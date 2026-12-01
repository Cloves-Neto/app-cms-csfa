import WrapPages from "@/layouts/WrapPages";
import {
  useSchoolMaterials,
  SchoolMaterialHeader,
  SchoolMaterialFilters,
  SchoolMaterialTable,
  SchoolMaterialImportModal,
  SchoolMaterialFormModal,
} from "@/features/schoolMaterial";

export function Materiais() {
  const m = useSchoolMaterials();

  return (
    <>
      <WrapPages
        header={
          <SchoolMaterialHeader
            onImportCsvClick={() => m.setIsImportModalOpen(true)}
            onNewMaterialClick={() => m.setIsCreateModalOpen(true)}
          />
        }
        content={
          <div className="space-y-4 w-full h-full flex flex-col min-h-0">
            <SchoolMaterialFilters
              totalCount={m.filteredMaterials.length}
              searchTerm={m.searchTerm}
              onSearchChange={m.setSearchTerm}
            />
            <SchoolMaterialTable
              materials={m.filteredMaterials}
              isLoading={m.isLoading}
              onImportClick={() => m.setIsImportModalOpen(true)}
              onDelete={m.handleDelete}
            />
          </div>
        }
      />
      <SchoolMaterialImportModal
        isOpen={m.isImportModalOpen}
        onClose={() => m.setIsImportModalOpen(false)}
        onImportSuccess={m.fetchMaterials}
      />
      <SchoolMaterialFormModal
        isOpen={m.isCreateModalOpen}
        onClose={() => m.setIsCreateModalOpen(false)}
        title={m.title}
        onTitleChange={m.setTitle}
        academicYear={m.academicYear}
        onAcademicYearChange={m.setAcademicYear}
        segment={m.segment}
        onSegmentChange={m.setSegment}
        grade={m.grade}
        onGradeChange={m.setGrade}
        fileUrl={m.fileUrl}
        onFileUrlChange={m.setFileUrl}
        isUploading={m.isUploading}
        isSaving={m.isSaving}
        onFileUpload={m.handleFileUpload}
        onSubmit={m.handleCreateSubmit}
      />
    </>
  );
}

export default Materiais;
