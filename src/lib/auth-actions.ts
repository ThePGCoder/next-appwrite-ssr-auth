"use server";

import { createAdminClient, createSessionClient } from "./appwrite-server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ID, Query } from "node-appwrite";

export async function signUp(
  email: string,
  password: string,
  name: string,
  username: string
) {
  const { account, users } = await createAdminClient();

  try {
    // Check if username already exists by searching for users with this name as a label
    const existingUsers = await users.list([
      Query.contains("labels", [username]),
    ]);

    if (existingUsers.total > 0) {
      return { success: false, error: "Username already exists" };
    }

    // Create the user account
    const user = await account.create(ID.unique(), email, password, name);

    // Update user with username as a label using the Users API
    try {
      await users.updateLabels(user.$id, [username]);
    } catch (labelError) {
      // If labels don't work, try using prefs to store username
      console.log("Labels failed, trying prefs:", labelError);
      await users.updatePrefs(user.$id, { username: username });
    }

    // Create session
    const session = await account.createEmailPasswordSession(email, password);

    const cookieStore = await cookies();
    cookieStore.set("session", session.secret, {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: true,
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function signIn(email: string, password: string) {
  const { account } = await createAdminClient();

  try {
    const session = await account.createEmailPasswordSession(email, password);

    const cookieStore = await cookies();
    cookieStore.set("session", session.secret, {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: true,
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function signOut() {
  const { account } = await createSessionClient();

  try {
    await account.deleteSession("current");
    const cookieStore = await cookies();
    cookieStore.delete("session");
  } catch (error) {
    // Handle error silently
  }

  redirect("/login");
}

export async function getCurrentUser() {
  try {
    const { account } = await createSessionClient();
    const user = await account.get();
    return user;
  } catch (error) {
    return null;
  }
}

export async function forgotPassword(email: string) {
  try {
    // Use client-side account for recovery (this needs to be done client-side)
    const { account } = await import("../lib/appwrite");

    // Use your actual domain URL for password recovery
    const recoveryUrl =
      process.env.NODE_ENV === "production"
        ? "https://yourdomain.com/reset-password" // Replace with your production domain
        : "http://localhost:3000/reset-password";

    await account.createRecovery(email, recoveryUrl);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function checkUsernameAvailability(username: string) {
  const { users } = await createAdminClient();

  try {
    const existingUsers = await users.list([
      Query.contains("labels", [username]),
    ]);

    return { available: existingUsers.total === 0 };
  } catch (error: any) {
    return { available: false, error: error.message };
  }
}

export async function getUserWithUsername() {
  try {
    const { account } = await createSessionClient();
    const user = await account.get();

    // Get username from labels (first label is the username)
    const username =
      user.labels && user.labels.length > 0 ? user.labels[0] : null;

    return { ...user, username };
  } catch (error) {
    return null;
  }
}
