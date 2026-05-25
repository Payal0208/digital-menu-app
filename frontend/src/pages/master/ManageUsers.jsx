import { useEffect, useState } from "react";
import { Trash2, Plus } from "lucide-react";

import axios from "../../api/axios";

const ManageUsers = () => {

  const [users, setUsers] = useState([]);

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role_id: 2
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {

    try {

      const res = await axios.get("/users");

      setUsers(res.data || []);

    } catch (err) {

      console.log(err);

    }
  };

  const createUser = async () => {

    try {

      await axios.post("/users", userForm);

      fetchUsers();

      setUserForm({
        name: "",
        email: "",
        password: "",
        role_id: 2
      });

      alert("User Created");

    } catch (err) {

      console.log(err);

    }
  };

  const deleteUser = async (id) => {

    try {

      await axios.delete(`/users/${id}`);

      fetchUsers();

    } catch (err) {

      console.log(err);

    }
  };

  return (
    <div className="bg-white rounded-3xl p-7 border border-red-100">

      <div className="flex justify-between items-center mb-7">

        <h2 className="text-3xl font-bold text-red-500">
          User Management
        </h2>

      </div>

      {/* FORM */}

      <div className="grid grid-cols-2 gap-4 mb-8">

        <input
          type="text"
          placeholder="Name"
          value={userForm.name}
          onChange={(e) =>
            setUserForm({
              ...userForm,
              name: e.target.value
            })
          }
          className="border p-4 rounded-2xl"
        />

        <input
          type="email"
          placeholder="Email"
          value={userForm.email}
          onChange={(e) =>
            setUserForm({
              ...userForm,
              email: e.target.value
            })
          }
          className="border p-4 rounded-2xl"
        />

        <input
          type="password"
          placeholder="Password"
          value={userForm.password}
          onChange={(e) =>
            setUserForm({
              ...userForm,
              password: e.target.value
            })
          }
          className="border p-4 rounded-2xl"
        />

        <select
          value={userForm.role_id}
          onChange={(e) =>
            setUserForm({
              ...userForm,
              role_id: e.target.value
            })
          }
          className="border p-4 rounded-2xl"
        >

          <option value={1}>MASTER</option>

          <option value={2}>MANAGER</option>

          <option value={3}>WAITER</option>

        </select>

      </div>

      <button
        onClick={createUser}
        className="bg-red-500 text-white px-6 py-4 rounded-2xl mb-8 flex items-center gap-2"
      >
        <Plus size={18} />
        Create User
      </button>

      {/* USERS */}

      <div className="space-y-4">

        {users.map((user) => (

          <div
            key={user.id}
            className="border border-red-100 rounded-2xl p-5 flex justify-between items-center"
          >

            <div>

              <h3 className="font-bold text-lg">
                {user.name}
              </h3>

              <p className="text-gray-500">
                {user.email}
              </p>

            </div>

            <button
              onClick={() => deleteUser(user.id)}
              className="bg-red-100 p-3 rounded-xl"
            >
              <Trash2 size={18} />
            </button>

          </div>

        ))}

      </div>

    </div>
  );
};

export default ManageUsers;