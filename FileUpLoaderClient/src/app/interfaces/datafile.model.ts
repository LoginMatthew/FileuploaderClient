export interface DataFile {
  id: string;
  name: string;
  description: string;
  uploader: string | null;
  creationDate: string | null;
  fileType: string;
  isPrivate: boolean;
  downloadName: string;
  canManage: boolean;
  updatedAt?: string | null;
  deletedAt?: string | null;
}
