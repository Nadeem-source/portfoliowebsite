import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Eye, X } from 'lucide-react';
import type { Project, ProjectCategory } from '../shared/types';
import { ProjectPreviewVisual } from './ProjectPreviewVisual';

interface ProjectsSectionProps {
  projects: Project[];
  onInquireProject: (projectTitle: string) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All Projects',
  'Business Websites',
  'E-commerce Websites',
  'Restaurant Websites',
  'React Applications',
  'Automation Projects',
];

export function ProjectsSection({ projects, onInquireProject }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All Projects');
  const [detailProject, setDetailProject] = useState<Project | null>(null);
  const [demoProject, setDemoProject] = useState<Project | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All Projects') return projects;
    return projects.filter(
      (p) => p.category === activeCategory || p.secondaryCategory === activeCategory,
    );
  }, [projects, activeCategory]);

  useEffect(() => {
    if (!detailProject && !demoProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDetailProject(null);
        setDemoProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailProject, demoProject]);

  const isExternalHttpUrl = (url?: string): boolean => {
    if (!url) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  };

  return (
    <section id="projects" className="border-b border-[#DDD9E6] bg-[#F7F6F9] py-16 sm:py-20 dark:border-zinc-800/80 dark:bg-transparent">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-wide text-[#2B2D8F] dark:text-blue-400">
              Selected Work
            </p>
            <h2 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0C0B1D] sm:text-4xl dark:text-white">
              Projects built for clarity, conversion, and automation.
            </h2>
          </div>

          <p className="text-xs font-mono text-[#4A456B] tabular-nums dark:text-slate-400">
            Showing {filteredProjects.length} of {projects.length} projects
          </p>
        </div>

        {/* Category Filter Segmented Controls */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#DDD9E6] bg-[#EAE7F2] p-1.5 dark:border-zinc-800 dark:bg-[#0F111A]"
        >
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#0C0B1D] font-semibold shadow-sm dark:bg-blue-600 dark:text-white'
                    : 'text-[#343054] hover:text-[#0C0B1D] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[#C9C3D8] bg-white/70 p-10 text-center dark:border-zinc-800 dark:bg-transparent">
            <p className="font-display text-base font-semibold text-[#0C0B1D] dark:text-white">
              No projects match this category yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('All Projects')}
              className="mt-3 rounded-lg bg-[#13184A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E256E] dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#DDD9E6] bg-white transition-all hover:border-[#2B2D8F]/45 hover:shadow-[0_14px_34px_-20px_rgba(19,24,74,0.18)] dark:border-zinc-800 dark:bg-[#0F111A] dark:hover:border-blue-400/40 dark:hover:shadow-none"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#DDD9E6] bg-zinc-950 dark:border-zinc-800">
                  <ProjectPreviewVisual
                    template={project.previewTemplate}
                    title={project.title}
                    imageUrl={project.imageUrl}
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[#4A456B] dark:text-slate-400">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.createdAt.slice(0, 4)}</span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-[#0C0B1D] dark:text-white">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#343054] dark:text-slate-400">
                      {project.description}
                    </p>

                    <p className="mt-3 font-mono text-xs text-[#4A456B] dark:text-slate-400">
                      {project.techStack.join(' · ')}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2.5 border-t border-[#ECE9F3] pt-4 dark:border-zinc-800/80">
                    {isExternalHttpUrl(project.demoUrl) ? (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-3 py-2 text-xs font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 transition-all whitespace-nowrap shrink-0"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live Demo</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDemoProject(project)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-3 py-2 text-xs font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 transition-all whitespace-nowrap shrink-0"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live Demo</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDetailProject(project)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#C9C3D8] bg-white px-3 py-2 text-xs font-semibold text-[#0C0B1D] hover:bg-[#F3F1F8] hover:border-[#2B2D8F]/40 dark:border-zinc-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-zinc-800/80 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View Details</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Case Study Details Modal */}
      {detailProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B1D]/65 p-4 backdrop-blur-sm dark:bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          onClick={() => setDetailProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0F111A]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#4A456B] dark:text-slate-400">
                  {detailProject.category} · {detailProject.createdAt}
                </p>
                <h3
                  id="project-detail-title"
                  className="mt-1 font-display text-2xl font-bold text-[#0C0B1D] dark:text-white"
                >
                  {detailProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailProject(null)}
                aria-label="Close project details"
                className="rounded-lg border border-[#D4CFE0] p-2 text-[#343054] hover:bg-[#F3F1F8] hover:text-[#0C0B1D] dark:border-zinc-800 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 aspect-[16/9] overflow-hidden rounded-xl border border-[#DDD9E6] dark:border-zinc-800">
              <ProjectPreviewVisual
                template={detailProject.previewTemplate}
                title={detailProject.title}
                imageUrl={detailProject.imageUrl}
              />
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-[#2B2D8F] dark:text-blue-400">
                  Project Overview
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-[#1E1B3A] dark:text-slate-300">
                  {detailProject.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#DDD9E6] bg-[#FAF9FC] p-4 dark:border-zinc-800 dark:bg-transparent">
                  <h4 className="text-xs font-semibold text-[#0C0B1D] dark:text-white">Challenge</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#343054] dark:text-slate-400">
                    {detailProject.challenge}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDD9E6] bg-[#FAF9FC] p-4 dark:border-zinc-800 dark:bg-transparent">
                  <h4 className="text-xs font-semibold text-[#0C0B1D] dark:text-white">Solution</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#343054] dark:text-slate-400">
                    {detailProject.solution}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDD9E6] bg-[#F5F3F9] px-4 py-3 dark:border-zinc-800 dark:bg-[#141724]">
                <div>
                  <span className="text-xs text-[#4A456B] dark:text-slate-400">Measured Outcome: </span>
                  <span className="text-xs font-semibold text-[#0C0B1D] dark:text-white">
                    {detailProject.impactMetric}
                  </span>
                </div>
                <span className="font-mono text-xs font-medium text-[#2B2D8F] dark:text-blue-400">
                  {detailProject.techStack.join(' · ')}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#DDD9E6] pt-5 dark:border-zinc-800">
              {isExternalHttpUrl(detailProject.demoUrl) ? (
                <a
                  href={detailProject.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9C3D8] px-4 py-2 text-xs font-semibold text-[#0C0B1D] hover:bg-[#F3F1F8] dark:border-zinc-700 dark:text-slate-200 dark:hover:bg-zinc-800"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open Live Demo</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const target = detailProject;
                    setDetailProject(null);
                    setDemoProject(target);
                  }}
                  className="rounded-lg border border-[#C9C3D8] px-4 py-2 text-xs font-semibold text-[#0C0B1D] hover:bg-[#F3F1F8] dark:border-zinc-700 dark:text-slate-200 dark:hover:bg-zinc-800"
                >
                  Open Interactive Demo
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const title = detailProject.title;
                  setDetailProject(null);
                  onInquireProject(title);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-4 py-2 text-xs font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 transition-all"
              >
                <span>Build Something Similar</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Live Demo Sandbox Modal */}
      {demoProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B1D]/65 p-4 backdrop-blur-sm dark:bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={() => setDemoProject(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl border border-[#DDD9E6] bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0F111A]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#2B2D8F] dark:text-blue-400">
                  Interactive Project Demo
                </p>
                <h3
                  id="demo-modal-title"
                  className="mt-1 font-display text-xl font-bold text-[#0C0B1D] dark:text-white"
                >
                  {demoProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDemoProject(null)}
                aria-label="Close live demo"
                className="rounded-lg border border-[#D4CFE0] p-2 text-[#343054] hover:bg-[#F3F1F8] hover:text-[#0C0B1D] dark:border-zinc-800 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              <ProjectPreviewVisual
                template={demoProject.previewTemplate}
                title={demoProject.title}
                interactive
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs text-[#4A456B] dark:text-slate-400">
                Stack: {demoProject.techStack.join(' · ')}
              </p>
              <button
                type="button"
                onClick={() => {
                  const title = demoProject.title;
                  setDemoProject(null);
                  onInquireProject(title);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#13184A] via-[#2B2D8F] to-[#5B21B6] px-4 py-2 text-xs font-semibold text-white hover:from-[#1B2266] hover:via-[#3730A3] hover:to-[#6D28D9] dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600 dark:hover:from-blue-500 dark:hover:via-indigo-500 dark:hover:to-violet-500 transition-all"
              >
                <span>Request Similar Build</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
