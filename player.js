var Player = pc.createScript('player');

Player.attributes.add('moveSpeed', {type: 'number', default: 10});
Player.attributes.add('bulletPrefab', {type: 'asset', assetType: 'template'});
Player.attributes.add('fireRate', {type: 'number', default: 0.1});
Player.attributes.add('health', {type: 'number', default: 100});

Player.prototype.initialize = function() {
    this.velocity = new pc.Vec3(0, 0, 0);
    this.fireTimer = 0;
    this.canShoot = true;
    this.app.on('input:down', this.onInputDown, this);
    this.entity.on('health:change', this.onHealthChange, this);
};

Player.prototype.update = function(dt) {
    // Movement input
    var moveDir = new pc.Vec3(0, 0, 0);
    
    if (this.app.keyboard.isPressed(pc.KEY_W) || this.app.keyboard.isPressed(pc.KEY_UP)) {
        moveDir.z -= 1;
    }
    if (this.app.keyboard.isPressed(pc.KEY_S) || this.app.keyboard.isPressed(pc.KEY_DOWN)) {
        moveDir.z += 1;
    }
    if (this.app.keyboard.isPressed(pc.KEY_A) || this.app.keyboard.isPressed(pc.KEY_LEFT)) {
        moveDir.x -= 1;
    }
    if (this.app.keyboard.isPressed(pc.KEY_D) || this.app.keyboard.isPressed(pc.KEY_RIGHT)) {
        moveDir.x += 1;
    }
    
    // Normalize and apply speed
    if (moveDir.length() > 0) {
        moveDir.normalize();
        this.entity.translateLocal(moveDir.scale(this.moveSpeed * dt));
    }
    
    // Rotation towards mouse
    this.rotateTowardsMouse();
    
    // Fire rate cooldown
    if (!this.canShoot) {
        this.fireTimer -= dt;
        if (this.fireTimer <= 0) {
            this.canShoot = true;
        }
    }
    
    // Auto-fire on left mouse button
    if (this.app.mouse.isPressed(pc.MOUSEBUTTON_LEFT) && this.canShoot) {
        this.shoot();
    }
};

Player.prototype.rotateTowardsMouse = function() {
    var mousePos = this.app.mouse.getPosition();
    var worldMouse = this.app.root.findByName('Camera').camera.screenToWorld(mousePos.x, mousePos.y, 10);
    var direction = worldMouse.sub(this.entity.getLocalPosition());
    var angle = Math.atan2(direction.x, direction.z);
    this.entity.setLocalEulerAngles(0, angle * 180 / Math.PI, 0);
};

Player.prototype.shoot = function() {
    if (!this.bulletPrefab) return;
    
    var bulletInstance = this.bulletPrefab.resource.instantiate();
    this.app.root.addChild(bulletInstance);
    
    var bulletPos = this.entity.getLocalPosition();
    bulletInstance.setLocalPosition(bulletPos.x, bulletPos.y, bulletPos.z - 1);
    
    var bulletScript = bulletInstance.script.bullet;
    if (bulletScript) {
        var direction = new pc.Vec3(0, 0, -1);
        direction = this.entity.getLocalRotation().transformVector(direction);
        bulletScript.setDirection(direction);
    }
    
    this.canShoot = false;
    this.fireTimer = this.fireRate;
};

Player.prototype.takeDamage = function(amount) {
    this.health -= amount;
    this.entity.fire('health:change', this.health);
    
    if (this.health <= 0) {
        this.entity.fire('player:dead');
        this.entity.destroy();
    }
};

Player.prototype.onHealthChange = function(newHealth) {
    // Update UI or visual feedback
    console.log('Player Health: ' + this.health);
};

Player.prototype.onInputDown = function(key) {
    // Handle special inputs
};