const prisma = require("../utils/prisma");

/**
 * Delete user account
 * @route DELETE /api/users/delete-account
 * @access Private
 */
exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    // Delete the user (cascades to servers, alerts, and their history)
    await prisma.user.delete({
      where: { id: userId }
    });

    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    console.error('Delete account error:', err.message);
    res.status(500).json({ message: 'Failed to delete account' });
  }
};

/**
 * Get Total Pings and Pings/Day
 * @route GET /api/users/stats
 * @access Public
 */
exports.getPingsStats = async (req, res) => {
  try {
    const stats = await prisma.globalStats.findUnique({
      where: {
        id: 1,
      },
      select: {
        totalPings: true,
        firstPingAt: true,
      },
    });

    let totalPings = 0;
    let pingsPerDay = 0;

    if (stats) {
      totalPings = Number(stats.totalPings);

      if (stats.firstPingAt) {
        const totalDays = Math.max(
          1,
          Math.ceil(
            (Date.now() - stats.firstPingAt.getTime()) /
              (1000 * 60 * 60 * 24)
          )
        );

        pingsPerDay = Math.round(totalPings / totalDays);
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        totalPings,
        pingsPerDay,
      },
    });
  } catch (error) {
    console.error("Error fetching public stats:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch public statistics.",
    });
  }
};

module.exports = exports;
