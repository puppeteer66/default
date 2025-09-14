const DEBUG_ID = '63a1352c74338ee04f73a2bd';


Creep.prototype.findEnergySource = function findEnergySource() {
  if (this.id == DEBUG_ID) {
    console.log("findEnergySource");
  }
  let sources = this.room.find(FIND_SOURCES);
  if (sources.length) {
    let source = _.find(sources, function(s){
      return s.pos.getOpenAdjacentPositions().length > 0;
    });
    if (source) {
      this.memory.source = source.id;
      return source;
    }
  }
}


Creep.prototype.harvestEnergy = function harvestEnergy() {
  if (this.id == DEBUG_ID) {
    console.log("harvestEnergy");
  }
  let source = Game.getObjectById(this.memory.source);
  if (this.pos.isNearTo(source)) {
    this.harvest(source);
  } else {
    this.moveTo(source);
  }
}

Creep.prototype.moveRoom = function(roomDestination) {
  let exit = this.room.findExitTo(roomDestination);
  this.moveTo(this.pos.findClosestByRange(exit));
}

Creep.prototype.setGatheringStatus = function setGatheringStatus() {
  if (this.carry.energy == 0) {
    this.memory.constructing = false; //TODO are these ever true?
    this.memory.upgrading = false;
    this.memory.repairing = false;
    if (!this.memory.gathering && this.carry.energy == 0) {
        this.memory.gathering = true;
    }
  }
  if (this.memory.gathering && this.carry.energy == this.carryCapacity) {
    this.memory.gathering = false;
  }
}


//creep has everything false, spawn is less than 100 missing: creep does nothing when full energy
Creep.prototype.distributeEnergyEarly = function distributeEnergyEarly() {
  if (this.id == DEBUG_ID) {
    console.log("distributeEnergyEarly", this.memory.constructing, this.memory.upgrading);
  }

  let hasOrder = false;

  //continue to construct or upgrade if youre already at it
  if (this.memory.constructing) {
    hasOrder = this.buildStructure();
  } else if (this.memory.upgrading) {
    hasOrder = this.upgrade();
  }



  //spawn energy is most important, followed by keeping the rcl. dont pull starters that are busy sending energy to construction/controller
  if (!hasOrder && this.room.energyCapacityAvailable - this.room.energyAvailable > 50) {
    hasOrder = this.deliverEnergy();
  }
  if (!hasOrder) {
    hasOrder = this.supplyTowers();
  }
  if (this.room.controller.ticksToDowngrade < 1000) {
    hasOrder = this.upgrade();
  }

  if (!hasOrder) {
    //hasOrder = this.repairStructures();
  }

  //construction over upgrading, unless upgrading is in process. after that, always upgrade
  if (!hasOrder) {
    hasOrder = this.buildStructure();
  }
  if (!hasOrder) {
    this.upgrade();
  }
}

Creep.prototype.supplyTowers = function supplyTowers() {
  if (this.id == DEBUG_ID) {
    console.log("supplyTowers");
  }

  let targets = this.room.find(FIND_STRUCTURES);
  targets = _.filter(targets, function(struct) {
    return struct.structureType == STRUCTURE_TOWER && struct.store.getFreeCapacity(RESOURCE_ENERGY) > 0;
  })
  if (targets.length) {
    let target = this.pos.findClosestByRange(targets);
    if (this.pos.isNearTo(target)) {
      this.transfer(target, RESOURCE_ENERGY);
    } else {
      this.moveTo(target);
    }
    return true;
  }
  return false;
}

Creep.prototype.deliverEnergy = function deliverEnergy() {
  if (this.id == DEBUG_ID) {
    console.log("deliverEnergy");
  }

  let targets = this.room.find(FIND_STRUCTURES);
  targets = _.filter(targets, function(struct) {
    let rightType = struct.structureType == STRUCTURE_SPAWN || struct.structureType == STRUCTURE_EXTENSION || struct.structureType == STRUCTURE_TOWER;
    return rightType && struct.store.getFreeCapacity(RESOURCE_ENERGY) > 0;
  })
  if (targets.length) {
    let target = this.pos.findClosestByRange(targets);
    if (this.pos.isNearTo(target)) {
      this.transfer(target, RESOURCE_ENERGY);
    } else {
      this.moveTo(target);
    }
    return true;
  }
  return false;
}

Creep.prototype.repairStructures = function repairStructures() {
  if (this.id == DEBUG_ID) {
    console.log("repairStructures");
  }
  let targets = this.room.find(FIND_STRUCTURES, {
      filter: object => object.hits < object.hitsMax - 100
  });

  targets.sort((a,b) => a.hits - b.hits);
  if (targets.length > 0) {
    let result = this.repair(targets[0]);
    if (result == ERR_NOT_IN_RANGE) {
      this.moveTo(targets[0]);
    }
    return true;
  }
  return false;
}

Creep.prototype.buildStructure = function buildStructure() {
  if (this.id == DEBUG_ID) {
    console.log("buildStructure");
  }
  let targets = this.room.find(FIND_CONSTRUCTION_SITES);
  if (targets.length) {
    let result = this.build(targets[0]);
    if (result == ERR_NOT_IN_RANGE) {
      this.moveTo(targets[0]);
    }
    return true;
  } else {
    this.memory.constructing = false;
    return false;
  }
}

Creep.prototype.upgrade = function upgrade() {
  if (this.id == DEBUG_ID) {
    console.log("upgrade");
  }
  let upgradeResult = this.upgradeController(this.room.controller);
  if (upgradeResult == ERR_NOT_IN_RANGE) {
    this.moveTo(this.room.controller);
  }
  return true;
}


Creep.prototype.leaveExit = function leaveExit() {
  if (this.pos.x == 0) {
    this.move(RIGHT);
  } else if (this.pos.x == 49) {
    this.move(LEFT);
  } else if (this.pos.y == 0) {
    this.move(BOTTOM);
  } else if (this.pos.y == 49) {
    this.move(TOP);
  } else {
    return false;
  }
  return true;
}
