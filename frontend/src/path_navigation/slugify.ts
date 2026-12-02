// \p{L} keeps letters from any language (including Hebrew), \p{N} keeps digits
export function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-") // any run of other characters -> one hyphen
    .replace(/^-+|-+$/g, ""); // no hyphens at the start or end
}
export const projectPath = (projectId: string, name: string): string => {
  const slug = slugify(name);
  return slug ? `/projects/${projectId}/${slug}` : `/projects/${projectId}`;
};

//usage : navigate(projectPath(project.project_id, project.name));
