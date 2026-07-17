"use client";

import { useMemo, useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Folder,
  Star,
  Play,
  MoreHorizontal,
  Plus,
  LayoutGrid,
  List,
  Search,
  Users,
  Tag,
  X,
} from "lucide-react";

const FOLDERS = ["All Projects", "Podcast", "Streams", "Client Work", "Favorites", "Shared with me"];

interface ProjectRow {
  id: string;
  title: string;
  clips: number;
  duration: string;
  status: string;
  favorite: boolean;
  thumb: string;
  tags: string[];
  collaborators: number;
  shared: boolean;
}

const INITIAL_PROJECTS: ProjectRow[] = [
  { id: "1", title: "Podcast Ep. 42 — Growth Marketing", clips: 6, duration: "48:12", status: "ready", favorite: true, thumb: "from-violet-500 to-fuchsia-500", tags: ["podcast", "marketing"], collaborators: 2, shared: true },
  { id: "2", title: "Twitch VOD — Ranked Grind", clips: 3, duration: "1:52:00", status: "processing", favorite: false, thumb: "from-sky-500 to-cyan-400", tags: ["gaming", "stream"], collaborators: 1, shared: false },
  { id: "3", title: "Keynote — Product Launch", clips: 9, duration: "22:40", status: "ready", favorite: true, thumb: "from-rose-500 to-orange-400", tags: ["client work", "keynote"], collaborators: 3, shared: true },
  { id: "4", title: "Interview — Sarah Chen", clips: 0, duration: "31:05", status: "uploading", favorite: false, thumb: "from-emerald-500 to-teal-400", tags: ["interview"], collaborators: 1, shared: false },
  { id: "5", title: "Panel — Future of AI", clips: 5, duration: "1:04:00", status: "ready", favorite: false, thumb: "from-amber-500 to-yellow-400", tags: ["panel", "ai"], collaborators: 1, shared: false },
  { id: "6", title: "Q&A Livestream Recap", clips: 4, duration: "56:20", status: "ready", favorite: false, thumb: "from-indigo-500 to-purple-400", tags: ["stream", "qa"], collaborators: 2, shared: true },
];

const STATUS_STYLE: Record<string, "default" | "primary" | "success" | "warning"> = {
  ready: "success",
  processing: "primary",
  uploading: "warning",
};

export default function ProjectsPage() {
  const [folder, setFolder] = useState("All Projects");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [projects, setProjects] = useState<ProjectRow[]>(INITIAL_PROJECTS);
  const [query, setQuery] = useState("");
  const [activeTags, setActiveTags] = useState<string[]>([]);

  const allTags = useMemo(() => Array.from(new Set(projects.flatMap((p) => p.tags))).sort(), [projects]);

  function toggleFavorite(id: string) {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)));
  }

  function toggleTagFilter(tag: string) {
    setActiveTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (folder === "Favorites" && !p.favorite) return false;
      if (folder === "Shared with me" && !p.shared) return false;
      if (query.trim() && !p.title.toLowerCase().includes(query.trim().toLowerCase())) return false;
      if (activeTags.length > 0 && !activeTags.every((t) => p.tags.includes(t))) return false;
      return true;
    });
  }, [projects, folder, query, activeTags]);

  return (
    <>
      <Topbar title="Projects" />
      <main className="flex gap-6 p-6">
        <aside className="hidden w-52 shrink-0 space-y-1 md:block">
          {FOLDERS.map((f) => (
            <button
              key={f}
              onClick={() => setFolder(f)}
              className={cn(
                "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
                folder === f ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-surface-2"
              )}
            >
              {f === "Favorites" ? (
                <Star className="h-4 w-4" />
              ) : f === "Shared with me" ? (
                <Users className="h-4 w-4" />
              ) : (
                <Folder className="h-4 w-4" />
              )}
              {f}
            </button>
          ))}
          <button className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-surface-2">
            <Plus className="h-4 w-4" /> New folder
          </button>

          {allTags.length > 0 && (
            <div className="pt-4">
              <div className="mb-2 flex items-center gap-1.5 px-3 text-xs font-medium text-muted-foreground">
                <Tag className="h-3.5 w-3.5" /> Tags
              </div>
              <div className="flex flex-wrap gap-1.5 px-3">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleTagFilter(tag)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                      activeTags.includes(tag)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:bg-surface-2"
                    )}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        <div className="flex-1">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects..."
                className="h-9 w-full rounded-xl border border-border bg-surface-2/60 pl-9 pr-8 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex gap-1 rounded-lg border border-border p-1">
              <button
                onClick={() => setView("grid")}
                className={cn("rounded-md p-1.5", view === "grid" && "bg-surface-2")}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView("list")}
                className={cn("rounded-md p-1.5", view === "list" && "bg-surface-2")}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <Card className="flex flex-col items-center gap-2 p-12 text-center text-sm text-muted-foreground">
              <Search className="h-6 w-6" />
              No projects match your search or filters.
            </Card>
          ) : (
            <div className={cn(view === "grid" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "space-y-2")}>
              {filtered.map((p) =>
                view === "grid" ? (
                  <Card key={p.id} className="group overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-glow">
                    <div className={`relative flex h-36 items-center justify-center bg-gradient-to-br ${p.thumb}`}>
                      <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                        <Play className="h-4 w-4 text-white" fill="white" />
                      </button>
                      <Badge variant={STATUS_STYLE[p.status]} className="absolute left-2 top-2 capitalize">{p.status}</Badge>
                      <button
                        onClick={() => toggleFavorite(p.id)}
                        className="absolute right-2 top-2 rounded-full bg-black/20 p-1 backdrop-blur transition-transform hover:scale-110"
                      >
                        <Star className={cn("h-3.5 w-3.5", p.favorite ? "fill-warning text-warning" : "text-white")} />
                      </button>
                      {p.shared && (
                        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white backdrop-blur">
                          <Users className="h-3 w-3" /> {p.collaborators}
                        </span>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="line-clamp-2 text-sm font-medium">{p.title}</h3>
                      <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{p.duration}</span>
                        <span>·</span>
                        <span>{p.clips} clips</span>
                      </div>
                      {p.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {p.tags.map((t) => (
                            <span key={t} className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] text-muted-foreground">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card key={p.id} className="flex items-center gap-4 p-3">
                    <div className={`h-12 w-12 shrink-0 rounded-lg bg-gradient-to-br ${p.thumb}`} />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{p.title}</div>
                      <div className="text-xs text-muted-foreground">{p.duration} · {p.clips} clips</div>
                    </div>
                    {p.shared && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="h-3.5 w-3.5" /> {p.collaborators}
                      </span>
                    )}
                    <Badge variant={STATUS_STYLE[p.status]} className="capitalize">{p.status}</Badge>
                    <button onClick={() => toggleFavorite(p.id)}>
                      <Star className={cn("h-4 w-4", p.favorite ? "fill-warning text-warning" : "text-muted-foreground")} />
                    </button>
                    <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                  </Card>
                )
              )}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
