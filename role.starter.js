var roleStarter = {

  /** @param {Creep} creep **/
  run: function(creep) {

    creep.setGatheringStatus();

    if (creep.memory.gathering) {
      if (creep.memory.targetRoom && creep.memory.targetRoom != creep.room.name) {
        creep.moveRoom(creep.memory.targetRoom);
      } else {
        if (!creep.leaveExit()) {
          creep.harvestEnergy();
        }
      }
    } else {
      if (creep.memory.home && creep.memory.home != creep.room.name) {
        creep.moveRoom(creep.memory.home);
      } else {
        if (!creep.leaveExit()) {
          creep.distributeEnergyEarly();
        }
      }
    }
  }
};

module.exports = roleStarter;
