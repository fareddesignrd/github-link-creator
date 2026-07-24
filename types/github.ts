export type RepositoryConfig = {
  owner: string;
  repository: string;
  branch: string;
};

export type ParsedInput = RepositoryConfig & {
  path: string;
  type: "github" | "raw" | "jsdelivr";
};

export type GeneratedLinks = {
  raw: string;
  cdn: string;
};

export type ConnectedRepository = RepositoryConfig & {
  id: string;
  htmlUrl: string;
  connectedAt: string;
  private: boolean;
  visibility?: string;
};

export type RepositoryDetails = {
  id: number;
  owner: string;
  repository: string;
  defaultBranch: string;
  htmlUrl: string;
  private: boolean;
  visibility?: string;
};

export type RepositoryItem = {
  name: string;
  path: string;
  type: "file" | "dir";
  size: number;
};
