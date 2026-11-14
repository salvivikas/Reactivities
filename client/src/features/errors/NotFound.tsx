import { SearchOff } from "@mui/icons-material";
import { Button, Paper, Typography } from "@mui/material";
import { Link } from "react-router";

function NotFound() {
  return (
    <Paper sx={{height:400, p: 6, display: "flex",flexDirection:"column", justifyContent: "center", alignItems: "center" }}>
      <SearchOff sx={{ fontSize: 100 }} color="primary"/>
      <Typography variant="h3" gutterBottom>
        Oops - we've looked everywhere but we could not find what you are looking for!
      </Typography>
      <Button fullWidth component={Link} to="/activities" sx={{ mt: 4 }}>
        Go Home
      </Button>
    </Paper>
  );
}

export default NotFound;
