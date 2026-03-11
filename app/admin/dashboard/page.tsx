export default function DashboardPage() {
  const stats = [
    { title: "Total Users", value: "1,245" },
    { title: "Mosques", value: "58" },
    { title: "Halal Restaurants", value: "136" },
    { title: "Notifications Sent", value: "24" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Dashboard</h2>
        <p className="mt-1 text-slate-500">
          Welcome to the HADI admin control panel.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div key={item.title} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{item.title}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}