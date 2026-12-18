import { getContent } from './content';

export async function getProjects() {
  return (await getContent()).projects;
}
