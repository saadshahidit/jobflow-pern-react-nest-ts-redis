import { useState, FormEvent } from 'react';
import { JobType } from '../types';
import { useCreateJob } from '../hooks/useJobs';
import FormField from './ui/FormField';
import Input from './ui/Input';
import Select from './ui/Select';
import Textarea from './ui/Textarea';
import Button from './ui/Button';

const JOB_TYPES: JobType[] = ['EMAIL', 'EXPORT', 'TRANSFORM'];

const defaultPayloads: Record<JobType, Record<string, string>> = {
  EMAIL: { to: '', subject: '', body: '' },
  EXPORT: { format: 'csv', resource: 'users' },
  TRANSFORM: { operation: 'uppercase', input: '' },
};

export default function JobForm({ onSuccess }: { onSuccess?: () => void }) {
  const [type, setType] = useState<JobType>('EMAIL');
  const [fields, setFields] = useState(defaultPayloads.EMAIL);
  const { mutate: createJob, isPending, isError, error } = useCreateJob();

  const handleTypeChange = (t: JobType) => {
    setType(t);
    setFields(defaultPayloads[t]);
  };

  const handleField = (key: string, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    createJob(
      { type, payload: fields },
      { onSuccess: () => { onSuccess?.(); } },
    );
  };

  const errorMsg = isError
    ? (error as any)?.response?.data?.message || 'Failed to submit job'
    : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMsg && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMsg}</div>
      )}

      <div>
        <label className="label">Job Type</label>
        <div className="flex gap-2">
          {JOB_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleTypeChange(t)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                type === t
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {Object.entries(fields).map(([key, value]) => (
        <FormField key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} htmlFor={key}>
          {key === 'body' || key === 'input' ? (
            <Textarea
              id={key}
              className="min-h-[80px] resize-y"
              value={value}
              onChange={(e) => handleField(key, e.target.value)}
              placeholder={key === 'body' ? 'Email body...' : 'Text to transform...'}
            />
          ) : key === 'format' ? (
            <Select id={key} value={value} onChange={(e) => handleField(key, e.target.value)}>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
              <option value="xlsx">XLSX</option>
            </Select>
          ) : key === 'operation' ? (
            <Select id={key} value={value} onChange={(e) => handleField(key, e.target.value)}>
              <option value="uppercase">Uppercase</option>
              <option value="lowercase">Lowercase</option>
              <option value="reverse">Reverse</option>
              <option value="trim">Trim</option>
            </Select>
          ) : (
            <Input
              id={key}
              type="text"
              value={value}
              onChange={(e) => handleField(key, e.target.value)}
              placeholder={key}
            />
          )}
        </FormField>
      ))}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? 'Submitting...' : 'Submit Job'}
      </Button>
    </form>
  );
}
