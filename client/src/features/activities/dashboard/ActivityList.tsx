import { Box, Typography } from "@mui/material";
import ActivityCard from "./ActivityCard";
import { useActivities } from "../../../lib/hooks/useActivities";

function ActivityList() {
  const { activities, isLoading } = useActivities();

  if (isLoading) {
    return (
      <Typography variant="h5" align="center" sx={{ mt: 10 }}>
        Loading...
      </Typography>
    );
  }

  if (!activities) {
    return (
      <Typography variant="h5" align="center" sx={{ mt: 10 }}>
        No Activities Found
      </Typography>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {activities.map((activity) => (
        <ActivityCard key={activity.id} activity={activity} />
      ))}
    </Box>
  );
}

export default ActivityList;
