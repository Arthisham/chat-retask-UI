import { useEffect, useState } from "react";
import { api } from "../api/api";
import { useNavigate } from "react-router-dom";

interface UsersListProps {
  userId: string;
}

export default function UsersList({ userId }: UsersListProps) {
  const [users, setUsers] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/users/users");
        const allUsers = res.data?.data || [];
        const filteredUsers = allUsers.filter((u: any) => u._id !== userId);
        setUsers(filteredUsers);
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    };
    fetchUsers();
  }, [userId]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div>
      <div className="p-2 sm:p-4 overflow-y-auto h-full max-h-[80vh]">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Users</h2>
          <button
            onClick={handleLogout}
            className="text-sm font-medium text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-md"
          >
            Logout
          </button>
        </div>

        {users.map((user) => (
          <div
            key={user._id}
            onClick={() => navigate(`/chat/${user._id}`)}
            className="flex items-center gap-3 p-3 cursor-pointer rounded-lg hover:bg-blue-100 transition-all border-b"
          >
            <div className="w-10 h-10 bg-blue-100 border border-blue-600 rounded-full flex items-center justify-center font-semibold text-blue-700 text-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <p className="font-medium text-gray-800 text-sm truncate">
              {user.name}
            </p>
          </div>
        ))}

        {users.length === 0 && (
          <p className="text-center text-gray-500 text-sm mt-4">
            No other users found.
          </p>
        )}
      </div>
    </div>
  );
}
