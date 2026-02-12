import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  questionCount: z.coerce.number().int().min(1).max(10),
  allowFollowUps: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  onSubmit: (values: FormValues) => void;
  isPending: boolean;
}

export default function StartSessionForm({ onSubmit, isPending }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { questionCount: 3, allowFollowUps: true },
  });

  return (
    <form className="card" onSubmit={handleSubmit(onSubmit)}>
      <h2>Start a New Interview Session</h2>

      <div className="field">
        <label htmlFor="questionCount">Number of Questions (1–10)</label>
        <input
          id="questionCount"
          type="number"
          min={1}
          max={10}
          {...register("questionCount")}
        />
        {errors.questionCount && (
          <p className="field-error">{errors.questionCount.message}</p>
        )}
      </div>

      <div className="field checkbox-field">
        <label>
          <input type="checkbox" {...register("allowFollowUps")} />
          Allow follow-up questions
        </label>
      </div>

      <button type="submit" disabled={isPending}>
        {isPending ? "Starting…" : "Start Session"}
      </button>
    </form>
  );
}
