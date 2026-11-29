import { useForm } from "react-hook-form";
import { useAccount } from "../../lib/hooks/useAccount";
import { loginSchema, type LoginSchema } from "../../lib/schemas/loginSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Paper, Typography } from "@mui/material";
import { LockOpen } from "@mui/icons-material";
import TextInput from "../../app/shared/components/TextInput";
import { Link, useLocation, useNavigate } from "react-router";

export default function LoginForm() {
  const { loginUser } = useAccount();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    control,
    handleSubmit,
    formState: { isValid, isSubmitting },
  } = useForm<LoginSchema>({
    mode: "onTouched",
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginSchema) => {
    loginUser.mutate(data, {
      onSuccess: () => {
        navigate(location.state?.from || "/activities");
      },
    });
  };
  return (
    <Paper
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
        padding: 3,
        maxWidth: "md",
        mx: "auto",
        borderRadius: 3,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          color: "secondary.main",
        }}
      >
        <LockOpen fontSize="large" />
        <Typography sx={{ variant: "h4" }}>Sign In</Typography>
        <TextInput label="Email" name="email" control={control} />
        <TextInput label="Password" name="password" type="password" control={control} />
        <Button type="submit" variant="contained" color="primary" size="large" fullWidth disabled={!isValid || isSubmitting}>
          Login
        </Button>
        <Typography sx={{ textAlign: "center" }}>
          Don't have an account?
          <Typography sx={{ ml: 2 }} component={Link} to="/register" color="primary">
            Sign Up
          </Typography>
        </Typography>
      </Box>
    </Paper>
  );
}
