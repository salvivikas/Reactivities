import { Divider, Paper, Typography } from "@mui/material";
import { useLocation } from "react-router";

function ServerError() {
  const { state } = useLocation();

  return (
    <Paper style={{ padding: "2rem" }}>
      {state?.error ? (
        <>
          <Typography variant="h3" gutterBottom sx={{ px: 4, pt: 2 }} color="secondary">
            {state.error?.message || "There has been a server error."}
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Typography variant="body1" sx={{ p: 4 }}>
            {state.error?.details || "Internal Server Error"}
          </Typography>
        </>
      ) : (
        <Typography variant="h3" gutterBottom sx={{ px: 4, pt: 2 }} color="secondary">
          There has been a server error.
        </Typography>
      )}
    </Paper>
  );
}

export default ServerError;
