export default function PagePlaceholder({ title, note }: { title: string; note?: string }) {
  return (
    <div>
      <h1 className="text-2xl font-bold">{title}</h1>
      {note && <p className="mt-2 text-gray-600">{note}</p>}
    </div>
  );
}
