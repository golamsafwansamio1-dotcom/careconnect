
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const router = useRouter();

  // Get Profile
  useEffect(() => {
    async function getProfile() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Profile loading failed");
        }

        setUser(data);
        setName(data.name || "");
      } catch (error) {
        console.error(error);
        setMessage("Failed to load profile");
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, [router]);

  // Update Profile
  async function handleUpdateProfile(e) {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!name.trim()) {
      setMessage("Name is required");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: name.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      setUser(data.user);
      setName(data.user.name);

      // Update LocalStorage User
      const savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...savedUser,
          name: data.user.name,
        })
      );

      setEditing(false);
      setMessage("Profile updated successfully!");

    } catch (error) {
      console.error(error);
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  // Cancel Editing
  function handleCancel() {
    setName(user.name || "");
    setEditing(false);
    setMessage("");
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-green-700 font-semibold">
          Loading Profile...
        </p>
      </div>
    );
  }

  // Profile Not Found
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-green-50 gap-4">
        <h2 className="text-xl font-bold text-gray-700">
          Profile not found
        </h2>

        <button
          onClick={() => router.push("/login")}
          className="bg-green-600 text-white px-6 py-2 rounded-lg"
        >
          Login
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center p-5">

      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">

        {/* Profile Header */}
        <div className="text-center mb-8">

          <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-green-500 shadow-md">

            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name || "User"}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full bg-green-600 flex items-center justify-center text-white text-4xl font-bold">
                {user.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}

          </div>

          <h1 className="text-2xl font-bold mt-4 text-gray-800">
            My Profile
          </h1>

          <p className="text-gray-500 mt-1">
            Welcome to CareConnect
          </p>

        </div>

        {/* Success / Error Message */}
        {message && (
          <p className="text-center text-sm text-green-700 mb-4">
            {message}
          </p>
        )}

        {/* Edit Form */}
        {editing ? (

          <form onSubmit={handleUpdateProfile}>

            <label className="block text-sm font-medium text-gray-600 mb-2">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              placeholder="Enter your name"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
              required
            />

            <div className="flex gap-3 mt-5">

              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>

            </div>

          </form>

        ) : (

          <div className="space-y-4">

            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500">
                Full Name
              </p>

              <h2 className="font-semibold text-gray-800">
                {user.name || "Not available"}
              </h2>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500">
                Email Address
              </p>

              <h2 className="font-semibold text-gray-800 break-all">
                {user.email || "Not available"}
              </h2>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500">
                Account Type
              </p>

              <h2 className="font-semibold text-gray-800 capitalize">
                {user.provider || "Email"}
              </h2>
            </div>

            <button
              onClick={() => {
                setName(user.name || "");
                setEditing(true);
                setMessage("");
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition"
            >
              Edit Profile
            </button>

          </div>

        )}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 rounded-lg mt-5 transition"
        >
          Logout
        </button>

        {/* Back to Home */}
        <button
          onClick={() => router.push("/")}
          className="w-full border border-green-600 text-green-700 hover:bg-green-50 font-semibold py-3 rounded-lg mt-3 transition"
        >
          Back to Home
        </button>

      </div>
    </div>
  );
}
