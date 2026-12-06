package pt.wisesafety.training;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

interface TrainingModuleRepository
    extends JpaRepository<TrainingModule, UUID>, JpaSpecificationExecutor<TrainingModule> {}
