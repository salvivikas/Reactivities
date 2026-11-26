import { Box, Button, Paper, Typography } from "@mui/material";
import { formatISO } from "date-fns";
import { useEffect } from "react";
import { useActivities } from "../../../lib/hooks/useActivities";
import { useNavigate, useParams } from "react-router";
import { useForm } from "react-hook-form";
import { activitySchema, type ActivityFormValues, type ActivitySchema } from "../../../lib/schemas/activitySchema";
import { zodResolver } from "@hookform/resolvers/zod";
import TextInput from "../../../app/shared/components/TextInput";
import { CategoryOptions } from "./categoryOptions";
import SelectInput from "../../../app/shared/components/SelectInput";
import DateTimeInput from "../../../app/shared/components/DateTimeInput";
import LocationInput from "../../../app/shared/components/LocationInput";

function ActivityForm() {
  const { reset, control, handleSubmit } = useForm<ActivityFormValues, undefined, ActivitySchema>({
    mode: "onTouched",
    resolver: zodResolver(activitySchema),
    defaultValues: { title: "", description: "", category: "", date: null, location: "" },
  });
  const { id } = useParams();
  const { updateActivity, createActivity, activity, isLoadingActivity } = useActivities(id);
  const navigate = useNavigate();

  useEffect(() => {
    if (activity) {
      reset({ ...activity, date: new Date(activity.date), location: { city: activity.city, venue: activity.venue, latitude: activity.latitude, longitude: activity.longitude } });
    }
  }, [activity, reset]);

  const onSubmit = (data: ActivitySchema) => {
    const { location, date, ...fields } = data;
    const payload = { ...fields, ...location, date: formatISO(date) };
    if (activity) {
      updateActivity.mutate({ ...payload, id: activity.id }, { onSuccess: () => navigate(`/activities/${activity.id}`) });
    } else {
      createActivity.mutate(payload, {
        onSuccess: (id) => navigate(`/activities/${id}`),
      });
    }
  };

  if (isLoadingActivity) {
    return (
      <Typography variant="h5" align="center" sx={{ mt: 10 }}>
        Loading Activity...
      </Typography>
    );
  }
  if (id && !activity) {
    return <Typography color="error">Unable to load the activity.</Typography>;
  }

  return (
    <Paper sx={{ borderRadius: 3, padding: 3 }}>
      <Typography variant="h5" gutterBottom color="primary">
        {activity ? "Edit Activity" : "Create Activity"}
      </Typography>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <TextInput label="Title" name="title" control={control} />
        <TextInput label="Description" name="description" control={control} multiline rows={3} />

        <Box sx={{ display: "flex", gap: 3 }}>
          <SelectInput label="Category" name="category" control={control} items={CategoryOptions} />
          <DateTimeInput label="Date" name="date" control={control} />
        </Box>
        <LocationInput label="Enter the location" name="location" control={control} />
        <Box sx={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
          <Button color="inherit" onClick={() => navigate(activity ? `/activities/${activity.id}` : "/activities")}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="success" disabled={updateActivity.isPending || createActivity.isPending}>
            Submit
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

export default ActivityForm;
