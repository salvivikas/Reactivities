import { FormControl, FormHelperText, InputLabel, MenuItem, Select, type SelectProps } from "@mui/material";
import { useController, type FieldPath, type FieldValues, type UseControllerProps } from "react-hook-form";

type Props<T extends FieldValues, TOutput extends FieldValues> = {
  items: { text: string; value: string }[];
  label: string;
} & UseControllerProps<T, FieldPath<T>, TOutput> &
  SelectProps;

export default function SelectInput<T extends FieldValues, TOutput extends FieldValues>(props: Props<T, TOutput>) {
  const { field, fieldState } = useController({ ...props });
  return (
    <FormControl fullWidth error={!!fieldState.error}>
      <InputLabel>{props.label}</InputLabel>
      <Select value={field.value || ""} label={props.label} onChange={field.onChange} onBlur={field.onBlur}>
        {props.items.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.text}
          </MenuItem>
        ))}
      </Select>
      <FormHelperText>{fieldState.error?.message}</FormHelperText>
    </FormControl>
  );
}
