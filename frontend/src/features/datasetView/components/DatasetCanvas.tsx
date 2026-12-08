import { Header } from "./Header";
import { Selection } from "./Selection";

export function DatasetCanvas() {
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      <Header />
      <div className="flex h-full min-h-0 min-w-0 flex-col gap-2 p-2">
        <div className="flex h-full min-h-0 w-1/4 min-w-0 flex-col gap-2 p-2">
          <Selection />
        </div>
      </div>
    </div>
  );
}
