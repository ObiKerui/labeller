interface HeaderProps {
  datasetName: string;
}

export function Header({ datasetName }: HeaderProps) {
  return (
    <header className="flex h-12 items-center justify-between border-b px-4">
      <h1 className="text-lg font-semibold">{datasetName}</h1>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600"
        >
          Action 1
        </button>
        <button
          type="button"
          className="rounded bg-green-500 px-3 py-1 text-white hover:bg-green-600"
        >
          Action 2
        </button>
      </div>
    </header>
  );
}
