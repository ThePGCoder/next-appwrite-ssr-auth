import { redirect } from "next/navigation";
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Avatar,
} from "@mui/material";
import { getUserWithUsername, signOut } from "@/lib/auth-actions";
import { Person } from "@mui/icons-material";

export default async function AccountPage() {
  const user = await getUserWithUsername();

  if (!user) {
    redirect("/login");
  }

  return (
    <Container component="main" maxWidth="md">
      <Box
        sx={{
          marginTop: 8,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Paper elevation={3} sx={{ padding: 4, width: "100%" }}>
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Avatar sx={{ width: 80, height: 80, margin: "0 auto", mb: 2 }}>
              <Person sx={{ fontSize: 40 }} />
            </Avatar>
            <Typography component="h1" variant="h4" gutterBottom>
              Welcome, {user.name}!
            </Typography>
            {user.username && (
              <Typography variant="h6" color="text.secondary" gutterBottom>
                @{user.username}
              </Typography>
            )}
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Account Information
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Name:</strong> {user.name}
            </Typography>
            {user.username && (
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Username:</strong> @{user.username}
              </Typography>
            )}
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Email:</strong> {user.email}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Account ID:</strong> {user.$id}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Email Verified:</strong>{" "}
              {user.emailVerification ? "Yes" : "No"}
            </Typography>
            <Typography variant="body1">
              <strong>Account Created:</strong>{" "}
              {new Date(user.$createdAt).toLocaleDateString()}
            </Typography>
          </Box>

          <Box sx={{ textAlign: "center" }}>
            <form action={signOut}>
              <Button
                type="submit"
                variant="outlined"
                color="error"
                size="large"
              >
                Sign Out
              </Button>
            </form>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}
