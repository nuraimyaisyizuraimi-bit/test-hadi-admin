"use client";

import { useEffect, useState } from "react";
import { getUsers, UserItem } from "@/lib/users";

export default function UsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await getUsers();
        setUsers(data);
      } catch (err: any) {
        setError(err.message || "Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  if (loading) {
    return <div className="rounded-2xl bg-white p-6 shadow-sm">Loading users...</div>;
  }

  if (error) {
    return <div className="rounded-2xl bg-white p-6 shadow-sm text-red-600">{error}</div>;
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-slate-900">Users</h2>
        <p className="mt-1 text-slate-500">Live users data from backend</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b text-left">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Phone</th>
              <th className="py-3 pr-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b">
                <td className="py-3 pr-4">{user.full_name}</td>
                <td className="py-3 pr-4">{user.email}</td>
                <td className="py-3 pr-4">{user.phone}</td>
                <td className="py-3 pr-4">{user.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}