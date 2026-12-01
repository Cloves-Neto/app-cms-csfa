import { useState, useEffect, useCallback, useMemo, type ChangeEvent, type FormEvent } from "react";
import {
  schoolMaterialService,
  type ISchoolMaterial,
  type SchoolMaterialService,
} from "../services/schoolMaterial.service";

export function useSchoolMaterials(service: SchoolMaterialService = schoolMaterialService) {
  const [materials, setMaterials] = useState<ISchoolMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [title, setTitle] = useState("");
  const [academicYear, setAcademicYear] = useState<number>(new Date().getFullYear());
  const [segment, setSegment] = useState("ENSINO_FUNDAMENTAL_I");
  const [grade, setGrade] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fetchMaterials = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await service.getAll();
      setMaterials(data);
    } catch (error: any) {
      alert(error.response?.data?.message || "Erro ao carregar materiais");
    } finally {
      setIsLoading(false);
    }
  }, [service]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Deseja realmente excluir esta lista de materiais?")) return;
    try {
      await service.delete(id);
      alert("Lista removida com sucesso");
      fetchMaterials();
    } catch {
      alert("Erro ao remover lista");
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploading(true);
      const url = await service.uploadFile(file);
      if (url) setFileUrl(url);
    } catch {
      alert("Erro ao fazer upload do arquivo de material.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !grade.trim() || !fileUrl.trim()) {
      alert("Por favor, preencha todos os campos e envie ou informe o link do arquivo PDF.");
      return;
    }
    try {
      setIsSaving(true);
      await service.create({
        title,
        academicYear: Number(academicYear),
        segment,
        grade,
        fileUrl,
      });
      setIsCreateModalOpen(false);
      setTitle("");
      setGrade("");
      setFileUrl("");
      fetchMaterials();
    } catch {
      alert("Erro ao cadastrar lista de materiais.");
    } finally {
      setIsSaving(false);
    }
  };

  const filteredMaterials = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return materials;
    return materials.filter(
      (mat) =>
        mat.title.toLowerCase().includes(q) ||
        mat.grade.toLowerCase().includes(q) ||
        mat.segment.replace(/_/g, " ").toLowerCase().includes(q)
    );
  }, [materials, searchTerm]);

  return {
    filteredMaterials,
    isLoading,
    isImportModalOpen,
    setIsImportModalOpen,
    isCreateModalOpen,
    setIsCreateModalOpen,
    searchTerm,
    setSearchTerm,
    title,
    setTitle,
    academicYear,
    setAcademicYear,
    segment,
    setSegment,
    grade,
    setGrade,
    fileUrl,
    setFileUrl,
    isUploading,
    isSaving,
    fetchMaterials,
    handleDelete,
    handleFileUpload,
    handleCreateSubmit,
  };
}
