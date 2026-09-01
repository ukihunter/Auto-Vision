import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();

    // Get enough data for:
    // - current 7 days
    // - previous 7 days
    // - current 30 days
    // - previous 30 days
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 60);
    startDate.setHours(0, 0, 0, 0);

    const predictions = await prisma.vehiclePrediction.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: now,
        },
      },
      select: {
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    const getDateKey = (date: Date) => {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        "0",
      )}-${String(date.getDate()).padStart(2, "0")}`;
    };

    const getStartOfDay = (date: Date) => {
      const result = new Date(date);
      result.setHours(0, 0, 0, 0);
      return result;
    };

    const today = getStartOfDay(now);

    /*
     * 7 DAYS
     * Monday -> Sunday
     */
    const currentWeekStart = new Date(today);
    const dayOfWeek = currentWeekStart.getDay();

    // JS: Sunday = 0, Monday = 1
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    currentWeekStart.setDate(currentWeekStart.getDate() - daysSinceMonday);

    const weeklyData = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
      (day, index) => {
        const date = new Date(currentWeekStart);
        date.setDate(currentWeekStart.getDate() + index);

        const dateKey = getDateKey(date);

        const value = predictions.filter(
          (prediction) =>
            getDateKey(new Date(prediction.createdAt)) === dateKey,
        ).length;

        return {
          day,
          value,
        };
      },
    );

    /*
     * Previous week
     */
    const previousWeekStart = new Date(currentWeekStart);
    previousWeekStart.setDate(previousWeekStart.getDate() - 7);

    const previousWeekEnd = new Date(currentWeekStart);
    previousWeekEnd.setMilliseconds(-1);

    const previousWeekTotal = predictions.filter((prediction) => {
      const date = new Date(prediction.createdAt);

      return date >= previousWeekStart && date <= previousWeekEnd;
    }).length;

    const weeklyTotal = weeklyData.reduce(
      (total, item) => total + item.value,
      0,
    );

    /*
     * 30 DAYS
     *
     * Split into:
     * W1 = days 1-7
     * W2 = days 8-14
     * W3 = days 15-21
     * W4 = days 22-30
     */
    const monthlyStart = new Date(today);
    monthlyStart.setDate(monthlyStart.getDate() - 29);

    const monthlyData = [
      { day: "W1", start: 0, end: 6 },
      { day: "W2", start: 7, end: 13 },
      { day: "W3", start: 14, end: 20 },
      { day: "W4", start: 21, end: 29 },
    ].map((week) => {
      const start = new Date(monthlyStart);
      start.setDate(monthlyStart.getDate() + week.start);

      const end = new Date(monthlyStart);
      end.setDate(monthlyStart.getDate() + week.end);
      end.setHours(23, 59, 59, 999);

      const value = predictions.filter((prediction) => {
        const date = new Date(prediction.createdAt);

        return date >= start && date <= end;
      }).length;

      return {
        day: week.day,
        value,
      };
    });

    const monthlyTotal = monthlyData.reduce(
      (total, item) => total + item.value,
      0,
    );

    /*
     * Previous 30 days
     */
    const previousMonthStart = new Date(monthlyStart);
    previousMonthStart.setDate(previousMonthStart.getDate() - 30);

    const previousMonthEnd = new Date(monthlyStart);
    previousMonthEnd.setMilliseconds(-1);

    const previousMonthTotal = predictions.filter((prediction) => {
      const date = new Date(prediction.createdAt);

      return date >= previousMonthStart && date <= previousMonthEnd;
    }).length;

    const calculateChange = (current: number, previous: number): number => {
      if (previous === 0) {
        return current > 0 ? 100 : 0;
      }

      return ((current - previous) / previous) * 100;
    };

    return NextResponse.json({
      success: true,
      data: {
        weekly: weeklyData,
        monthly: monthlyData,

        totals: {
          weekly: weeklyTotal,
          monthly: monthlyTotal,
        },

        changes: {
          weekly: calculateChange(weeklyTotal, previousWeekTotal),
          monthly: calculateChange(monthlyTotal, previousMonthTotal),
        },
      },
    });
  } catch (error) {
    console.error("Failed to load prediction activity:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load prediction activity",
      },
      { status: 500 },
    );
  }
}
