import { chartsConfig } from "@/configs";




const websiteViewsChart  = {
  type: "bar",
  height: 220,
  series: [
    {
      name: "Views",
      data: [50, 20, 10, 22, 50, 10, 40],
    },
  ],
  options: {
    ...chartsConfig,
    colors: "#388e3c",
    plotOptions: {
      bar: {
        columnWidth: "16%",
        borderRadius: 5,
      },
    },
    xaxis: {
      ...chartsConfig.xaxis,
      categories: ["M", "T", "W", "T", "F", "S", "S"],
    },
  },
};

const dailySalesChart = {
  type: "line",
  height: 220,
  series: [
    {
      name: "Sales",
      data: [50, 40, 300, 320, 500, 350, 200, 230, 500],
    },
  ],
  options: {
    ...chartsConfig,
    colors: ["#0288d1"],
    stroke: {
      lineCap: "round",
    },
    markers: {
      size: 5,
    },
    xaxis: {
      ...chartsConfig.xaxis,
      categories: [
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
    },
  },
};

const completedTaskChart = {
  type: "line",
  height: 220,
  series: [
    {
      name: "Sales",
      data: [50, 40, 300, 320, 500, 350, 200, 230, 500],
    },
  ],
  options: {
    ...chartsConfig,
    colors: ["#388e3c"],
    stroke: {
      lineCap: "round",
    },
    markers: {
      size: 5,
    },
    xaxis: {
      ...chartsConfig.xaxis,
      categories: [
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
    },
  },
};
const completedTasksChart = {
  ...completedTaskChart,
  series: [
    {
      name: "Tasks",
      data: [50, 40, 300, 220, 500, 250, 400, 230, 500],
    },
  ],
};

export const statisticsChartsData = (userData) => {
  // Group transactions by month
  const monthlyData = Array.isArray(userData) ? 
    userData.reduce((acc, transaction) => {
      const date = new Date(transaction.createdAt);
      const month = date.getMonth();
      if (!acc[month]) {
        acc[month] = {
          count: 0,
          total: 0
        };
      }
      acc[month].count++;
      acc[month].total += transaction.amount || 0;
      return acc;
    }, {}) : {};

  // Convert monthly data into chart format
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyCounts = months.map((_, index) => monthlyData[index]?.count || 0);
  const monthlyTotals = months.map((_, index) => monthlyData[index]?.total || 0);

  const salesChart = {
    ...dailySalesChart,
    series: [{
      name: "Monthly Revenue",
      data: monthlyTotals,
    }],
    options: {
      ...dailySalesChart.options,
      xaxis: {
        ...chartsConfig.xaxis,
        categories: months,
      },
    },
  };

  const transactionsChart = {
    ...websiteViewsChart,
    series: [{
      name: "Transactions",
      data: monthlyCounts,
    }],
    options: {
      ...websiteViewsChart.options,
      xaxis: {
        ...chartsConfig.xaxis,
        categories: months,
      },
    },
  };

  return [
    {
      color: "white",
      title: "Monthly Transactions",
      description: "Transaction count by month",
      footer: "updated just now",
      chart: transactionsChart,
    },
    {
      color: "white",
      title: "Monthly Revenue",
      description: "Revenue amount by month",
      footer: "updated just now",
      chart: salesChart,
    },
    // {
    //   color: "white",
    //   title: "Completed Tasks",
    //   description: "Last Campaign Performance",
    //   footer: "just updated",
    //   chart: completedTasksChart,
    // },
  ];
};
