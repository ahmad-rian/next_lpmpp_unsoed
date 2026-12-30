-- Append the new statuses; existing ranks and rows stay unchanged.
ALTER TABLE `StudyProgramAccreditation`
  MODIFY `rank` ENUM('UNGGUL', 'BAIK_SEKALI', 'BAIK', 'TERAKREDITASI', 'A', 'B', 'C', 'TERAKREDITASI_PERTAMA', 'TERAKREDITASI_SEMENTARA', 'PROGRAM_STUDI_BARU') NULL;
