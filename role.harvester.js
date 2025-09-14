var roleHarvester = {

    /** @param {Creep} creep **/
    run: function(creep) {


      if(!creep.memory.gathering && creep.carry.energy == 0) {
            creep.memory.gathering = true;
	    }
	    if(creep.memory.gathering && creep.carry.energy == creep.carryCapacity) {
	        creep.memory.gathering = false;
	    }

	    if(creep.memory.gathering) {
        creep.harvestEnergy();
      } else {
        var targets = creep.room.find(FIND_STRUCTURES);
        targets = _.filter(targets, function(struct){
          let rightType = struct.structureType == STRUCTURE_EXTENSION || struct.structureType == STRUCTURE_SPAWN ||struct.structureType == STRUCTURE_TOWER;
          return rightType && struct.store.getFreeCapacity(RESOURCE_ENERGY) > 0;
        })
        if (targets.length) {
          let target = creep.pos.findClosestByRange(targets);
          if (creep.pos.isNearTo(target)) {
            creep.transfer(target, RESOURCE_ENERGY)
          } else {
            creep.moveTo(target);
          }
        }
	}
}
};

module.exports = roleHarvester;
