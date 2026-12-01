import { query } from '../config/db.js';

export const getOverviewAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const todayStr = new Date().toISOString().split('T')[0];

    // Run all independent analytics queries in parallel to minimize DB round-trip latency
    const [
      totalProblemsRes,
      solvedProblemsRes,
      difficultyRes,
      sessionsRes,
      todayTasksRes,
      topicProgressRes,
      recentSolvedRes,
      recentSessionsRes
    ] = await Promise.all([
      // 1. Total Problems count in the system
      query('SELECT count(*)::int as count FROM problems'),

      // 2. Distinct problems solved by this user (either Java or Python)
      query(
        `SELECT 
           count(DISTINCT problem_id)::int as total_solved,
           count(DISTINCT CASE WHEN language = 'Java' AND status = 'Solved' THEN problem_id END)::int as java_solved,
           count(DISTINCT CASE WHEN language = 'Python' AND status = 'Solved' THEN problem_id END)::int as python_solved
         FROM problem_attempts
         WHERE user_id = $1 AND status = 'Solved'`,
        [userId]
      ),

      // 3. Difficulty distribution of solved problems
      query(
        `SELECT 
           p.difficulty,
           count(DISTINCT p.id)::int as count
         FROM problems p
         JOIN problem_attempts a ON p.id = a.problem_id
         WHERE a.user_id = $1 AND a.status = 'Solved'
         GROUP BY p.difficulty`,
        [userId]
      ),

      // 4. Total study duration in minutes and hours
      query(
        `SELECT 
           COALESCE(sum(duration_minutes), 0)::int as total_minutes,
           count(*)::int as session_count
         FROM study_sessions
         WHERE user_id = $1`,
        [userId]
      ),

      // 5. Today's planner tasks & completion percentage
      query(
        `SELECT 
           id,
           title,
           target_minutes,
           completed,
           TO_CHAR(scheduled_date, 'YYYY-MM-DD') as scheduled_date
         FROM planner_tasks
         WHERE user_id = $1 AND scheduled_date = $2
         ORDER BY completed ASC, created_at DESC`,
        [userId, todayStr]
      ),

      // 6. Topic-wise progress summary
      query(
        `SELECT 
           t.id,
           t.name,
           t.category,
           count(DISTINCT p.id)::int as total_problems,
           count(DISTINCT CASE WHEN a.status = 'Solved' THEN p.id END)::int as solved_problems
         FROM topics t
         LEFT JOIN problem_topics pt ON t.id = pt.topic_id
         LEFT JOIN problems p ON pt.problem_id = p.id
         LEFT JOIN problem_attempts a ON p.id = a.problem_id AND a.user_id = $1
         GROUP BY t.id, t.name, t.category
         ORDER BY t.category ASC, t.name ASC`,
        [userId]
      ),

      // 7. Recent activity: recently solved problems
      query(
        `SELECT 
           p.title,
           a.language,
           a.status,
           a.solved_at as activity_time,
           'problem' as activity_type
         FROM problem_attempts a
         JOIN problems p ON a.problem_id = p.id
         WHERE a.user_id = $1 AND a.status = 'Solved'
         ORDER BY a.solved_at DESC
         LIMIT 5`,
        [userId]
      ),

      // 8. Recent activity: recently logged study sessions
      query(
        `SELECT 
           topic as title,
           duration_minutes,
           created_at as activity_time,
           'session' as activity_type
         FROM study_sessions
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT 5`,
        [userId]
      )
    ]);

    const totalProblems = totalProblemsRes.rows[0]?.count || 0;
    const totalSolved = solvedProblemsRes.rows[0]?.total_solved || 0;
    const javaSolved = solvedProblemsRes.rows[0]?.java_solved || 0;
    const pythonSolved = solvedProblemsRes.rows[0]?.python_solved || 0;
    const totalPending = Math.max(0, totalProblems - totalSolved);

    const difficultyMap = { Easy: 0, Medium: 0, Hard: 0 };
    difficultyRes.rows.forEach(r => {
      difficultyMap[r.difficulty] = r.count;
    });

    const totalStudyMinutes = sessionsRes.rows[0]?.total_minutes || 0;
    const totalStudyHours = (totalStudyMinutes / 60).toFixed(1);

    const todayTasks = todayTasksRes.rows;
    const todayCompleted = todayTasks.filter(t => t.completed).length;
    const dailyCompletionRate = todayTasks.length > 0 ? Math.round((todayCompleted / todayTasks.length) * 100) : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalProblems,
        totalSolved,
        totalPending,
        javaSolved,
        pythonSolved,
        totalStudyMinutes,
        totalStudyHours,
        dailyCompletionRate,
        todayTasksCount: todayTasks.length,
        todayCompletedCount: todayCompleted
      },
      difficultyDistribution: difficultyMap,
      todayTasks,
      topicProgress: topicProgressRes.rows,
      recentActivity: {
        recentSolved: recentSolvedRes.rows,
        recentSessions: recentSessionsRes.rows
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getWeeklyAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Generate array for the past 7 days
    const daysData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      daysData.push({ date: dateStr, day: dayName, studyMinutes: 0, problemsSolved: 0 });
    }

    const startDate = daysData[0].date;
    const endDate = daysData[daysData.length - 1].date;

    const [weeklySessionsRes, weeklySolvedRes] = await Promise.all([
      // Query study session minutes per day in the last 7 days
      query(
        `SELECT 
           TO_CHAR(session_date, 'YYYY-MM-DD') as date,
           sum(duration_minutes)::int as minutes
         FROM study_sessions
         WHERE user_id = $1 AND session_date BETWEEN $2 AND $3
         GROUP BY session_date`,
        [userId, startDate, endDate]
      ),
      // Query problems solved per day in the last 7 days
      query(
        `SELECT 
           TO_CHAR(solved_at, 'YYYY-MM-DD') as date,
           count(DISTINCT problem_id)::int as count
         FROM problem_attempts
         WHERE user_id = $1 AND status = 'Solved' AND solved_at::date BETWEEN $2 AND $3
         GROUP BY solved_at::date`,
        [userId, startDate, endDate]
      )
    ]);

    // Merge into daysData
    weeklySessionsRes.rows.forEach(r => {
      const found = daysData.find(d => d.date === r.date);
      if (found) found.studyMinutes = r.minutes;
    });

    weeklySolvedRes.rows.forEach(r => {
      const found = daysData.find(d => d.date === r.date);
      if (found) found.problemsSolved = r.count;
    });

    res.status(200).json({
      success: true,
      weeklyVelocity: daysData
    });
  } catch (error) {
    next(error);
  }
};
