import { TextField, type TextFieldProps } from "@mui/material";
import { useController, type FieldPath, type FieldValues, type UseControllerProps } from "react-hook-form";

type Props<T extends FieldValues, TOutput extends FieldValues> = UseControllerProps<T, FieldPath<T>, TOutput> & TextFieldProps;

export default function TextInput<T extends FieldValues, TOutput extends FieldValues>(props: Props<T, TOutput>) {
  const {field, fieldState} = useController({...props});
  return (
    <TextField
      {...field}
      {...props}
      value={field.value || ""}
      fullWidth
      error={!!fieldState.error}
      helperText={fieldState.error?.message}
    />
  );
}
