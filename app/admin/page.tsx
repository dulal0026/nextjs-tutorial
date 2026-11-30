
export default function AdminDashboardPage() {
  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold">
        Dashboard Overview
      </h2>

      <div className="grid gap-6 md:grid-cols-3">
        <DashboardCard title="Products" value="120" />
        <DashboardCard title="Orders" value="45" />
        <DashboardCard title="Customers" value="320" />
      </div>
    </div>
  );
}

function DashboardCard({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <p className="text-gray-500">{title}</p>
      <h3 className="mt-2 text-3xl font-bold">
        {value}
      </h3>
    </div>
  );
}
