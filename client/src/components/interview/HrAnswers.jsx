import { ChevronDown, Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from '../../hooks/useForm.js';
import { createAnswer, deleteAnswer, updateAnswer } from '../../services/interviewPrepService.js';
import { HR_QUESTIONS } from '../../utils/options.js';
import Button from '../Button.jsx';
import Card from '../Card.jsx';
import DeleteButton from '../DeleteButton.jsx';
import ErrorAlert from '../ErrorAlert.jsx';
import TextAreaField from '../TextAreaField.jsx';
import TextField from '../TextField.jsx';

const NEW = 'new';

// The common questions first, each with the saved answer if there is one, then the user's own questions.
function mergeQuestions(answers) {
  const isSame = (a, b) => a.toLowerCase() === b.toLowerCase();
  return [
    ...HR_QUESTIONS.map((question) => ({ question, answer: '', ...answers.find((item) => isSame(item.question, question)), isCommon: true })),
    ...answers.filter((item) => !HR_QUESTIONS.some((question) => isSame(item.question, question))),
  ];
}

export default function HrAnswers({ answers, onChange }) {
  // The question being edited, or NEW. One at a time, so unsaved text is never lost by opening another.
  const [editing, setEditing] = useState(null);
  const isBusy = editing !== null;

  function handleSaved(text) {
    setEditing(null);
    onChange(text);
  }

  return (
    <Card title="HR answers" action={(
      <Button variant="secondary" disabled={isBusy} onClick={() => setEditing(NEW)} className="-my-2">
        <Plus className="size-4" aria-hidden="true" />Add question
      </Button>
    )}>
      <p className="text-sm text-muted">Write a short answer once and use it for every company.</p>
      {editing === NEW && (
        <div className="mt-4"><AnswerForm item={{ question: '', answer: '' }} onSaved={handleSaved} onCancel={() => setEditing(null)} /></div>
      )}
      <ul className="mt-3 divide-y divide-line">
        {mergeQuestions(answers).map((item) => (
          <li key={item.id ?? item.question} className="py-3">
            {editing === item.question
              ? <AnswerForm item={item} onSaved={handleSaved} onCancel={() => setEditing(null)} />
              : <Answer item={item} isBusy={isBusy} onEdit={() => setEditing(item.question)} onChange={onChange} />}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Answer({ item: { id, question, answer, isCommon }, isBusy, onEdit, onChange }) {
  const editButton = (
    <Button variant="secondary" disabled={isBusy} onClick={onEdit} aria-label={`${answer ? 'Edit' : 'Write'} answer: ${question}`}>
      {answer ? 'Edit' : 'Write answer'}
    </Button>
  );
  const deleteButton = id && (
    <DeleteButton iconLabel={`Delete ${isCommon ? 'answer' : 'question'}: ${question}`}
      title={isCommon ? 'Delete this answer?' : 'Delete this question?'}
      description={isCommon ? 'The question stays, so you can answer it again.' : 'The question and your answer are deleted. This cannot be undone.'}
      onDelete={async () => { await deleteAnswer(id); onChange(isCommon ? 'Answer deleted.' : 'Question deleted.'); }} />
  );

  if (!answer) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="min-w-0 flex-1 basis-56 font-medium break-words">{question}</h3>
        <div className="flex items-center gap-1">{editButton}{deleteButton}</div>
      </div>
    );
  }
  return (
    <details className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
        <h3 className="min-w-0 font-medium break-words">{question}</h3>
        <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <p className="mt-1 text-sm leading-relaxed break-words whitespace-pre-wrap">{answer}</p>
      <div className="mt-3 flex items-center gap-1">{editButton}{deleteButton}</div>
    </details>
  );
}

function AnswerForm({ item, onSaved, onCancel }) {
  const { field, message, loading, handleSubmit } = useForm({
    initialValues: { question: item.question, answer: item.answer },
    submit: async (values) => {
      if (item.id) await updateAnswer(item.id, values);
      else await createAnswer(values);
      onSaved('Answer saved.');
    },
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl bg-canvas p-4">
      {message && <ErrorAlert>{message}</ErrorAlert>}
      {item.isCommon
        ? <h3 className="font-medium break-words">{item.question}</h3>
        : <TextField label="Question" required maxLength={200} {...field('question')} />}
      <TextAreaField label="Your answer" rows={7} hint="Up to 1,500 characters. Key points are enough." {...field('answer')} />
      <div className="flex gap-2.5">
        <Button type="submit" loading={loading}>Save</Button>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
