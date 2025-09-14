var roleHauler = {

    /** @param {Creep} creep **/
    run: function(creep) {

    creep.setGatheringStatus();

	    if(creep.memory.gathering) {
        	        creep.harvestEnergy();
                } else {
	        var targets = creep.room.find(FIND_CONSTRUCTION_SITES);
            if(targets.length) {
                if(creep.build(targets[0]) == ERR_NOT_IN_RANGE) {
                    creep.moveTo(targets[0], {visualizePathStyle: {stroke: '#ffffff'}});
                }
            }

	    }
	}
};

module.exports = roleHauler;
