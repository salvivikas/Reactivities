import { Box, debounce, List, ListItemButton, TextField, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import { useController, type FieldPath, type FieldValues, type UseControllerProps } from "react-hook-form";
import type { LocationIQSuggestion } from "../../../lib/types";
import axios from "axios";

type Props<T extends FieldValues, TOutput extends FieldValues> = { label: string } & UseControllerProps<T, FieldPath<T>, TOutput>;

export default function LocationInput<T extends FieldValues, TOutput extends FieldValues>(props: Props<T, TOutput>) {
  const { field, fieldState } = useController({ ...props });
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationIQSuggestion[]>([]);
  const inputValue = typeof field.value === "string" ? field.value : field.value?.venue ?? "";

  const locationURL = "https://api.locationiq.com/v1/autocomplete?key=pk.1ea3484072fa31685daa0d0c84622278&limit=5&dedup=1&format=json&q=";

  const fetchSuggestions = useMemo(
    () =>
      debounce(async (query: string) => {
        if (!query || query.length < 3) {
          setSuggestions([]);
          return;
        }
        setLoading(true);
        try {
          const response = await axios.get<LocationIQSuggestion[]>(locationURL + encodeURIComponent(query));
          const data: LocationIQSuggestion[] = response.data;
          setSuggestions(data);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      }, 500),
    [locationURL],
  );

  const handleChange = async (value: string) => {
    field.onChange(value);
    await fetchSuggestions(value);
  };

  const handleSelect = (location: LocationIQSuggestion) => {
    const city = location.address?.city || location.address?.town || location.address?.village || location.address?.suburb || location.address?.municipality || location.address?.county || "";
    const venue = location.display_name || "";
    const latitude = Number.parseFloat(location.lat);
    const longitude = Number.parseFloat(location.lon);
    field.onChange({ venue, city, latitude, longitude });
    setSuggestions([]);
  };

  return (
    <Box>
      <TextField label={props.label} name={field.name} inputRef={field.ref} onBlur={field.onBlur} value={inputValue} onChange={(e) => handleChange(e.target.value)} fullWidth variant="outlined" error={!!fieldState.error} helperText={fieldState.error?.message} />
      {loading && <Typography>Loading...</Typography>}
      {suggestions.length > 0 && (
        <List sx={{ border: 1 }}>
          {suggestions.map((suggestion) => (
            <ListItemButton divider key={suggestion.place_id} onClick={() => handleSelect(suggestion)}>
              {suggestion.display_name}
            </ListItemButton>
          ))}
        </List>
      )}
    </Box>
  );
}
