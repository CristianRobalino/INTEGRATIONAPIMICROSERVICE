package ec.edu.espe.mc_clientes.repositorio;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import ec.edu.espe.mc_clientes.model.Vehiculo;

@Repository
public interface VehiculoRepositorio extends JpaRepository<Vehiculo, UUID> {


    
}
