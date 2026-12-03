import { apiRequest, isMockMode } from "./api";
import { SAMPLE_PROJECTS } from "@/mocks/data";
import { Project } from "@/types";

export async function listProjects(): Promise<Project[]> {
  // API INTEGRATION POINT: GET /api/v1/projects
  if (isMockMode()) {
    return SAMPLE_PROJECTS;
  }
  return apiRequest<Project[]>("/api/v1/projects");
}
