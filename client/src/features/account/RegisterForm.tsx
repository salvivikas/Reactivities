import { useForm } from "react-hook-form";
import { useAccount } from "../../lib/hooks/useAccount";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Paper, Typography } from "@mui/material";
import { LockOpen } from "@mui/icons-material";
import TextInput from "../../app/shared/components/TextInput";
import { Link } from "react-router";
import { registerSchema, type RegisterSchema } from "../../lib/schemas/registerSchema";

export default function RegisterForm() {
  const { registerUser } = useAccount();

  const {
    control,
    handleSubmit,
    setError,
    formState: { isValid, isSubmitting },
  } = useForm<RegisterSchema>({
    mode: "onTouched",
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterSchema) => {
    registerUser.mutate(data, {
      onError: (error) => {
        if(Array.isArray(error)) {
          error.forEach(err=>{
            if(err.includes("Email")) setError('email', {message: err});
            else if(err.includes("Password")) setError('password', {message: err});
          })
        }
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
        <Typography sx={{ variant: "h4" }}>Register</Typography>
        <TextInput label="Email" name="email" control={control} />
        <TextInput label="Display Name" name="displayName" control={control} />
        <TextInput label="Password" name="password" type="password" control={control} />
        <Button type="submit" variant="contained" color="primary" size="large" fullWidth disabled={!isValid || isSubmitting}>
          Register
        </Button>
        <Typography sx={{ textAlign: "center" }}>
          Already have an account?
          <Typography sx={{ ml: 2 }} component={Link} to="/login" color="primary">
            Sign in
          </Typography>
        </Typography>
      </Box>
    </Paper>
  );
}
