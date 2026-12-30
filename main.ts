namespace SpriteKind {
    export const PowerUp = SpriteKind.create()
    export const EnemyShot = SpriteKind.create()
}

let facing = 1
let weaponTier = 1
let armorShield = 0
let bossKnight: Sprite = null

// Arena setup with 10 hearts and visible score
scene.setBackgroundColor(15)
effects.starField.startScreenEffect()
info.setLife(10)
info.setScore(0)
info.changeScoreBy(1)
info.changeScoreBy(-1)

// Hero sprite
let hero = sprites.create(img`
    . . . . 9 9 9 9 9 9 . . . .
    . . . 9 1 1 1 1 1 1 9 . . .
    . . 9 1 8 8 8 8 8 8 1 9 . .
    . . 9 8 5 5 8 8 5 5 8 9 . .
    . . 9 8 8 8 8 8 8 8 8 9 . .
    . . . 9 9 9 9 9 9 9 9 . . .
    . 5 5 9 9 1 1 1 1 9 9 5 5 .
    5 9 9 9 1 1 9 9 1 1 9 9 9 5
    5 9 . 9 1 9 9 9 9 1 9 . 9 5
    . . . 9 9 9 9 9 9 9 9 . . .
    . . . 8 8 . . . . 8 8 . . .
    . . . 9 9 . . . . 9 9 . . .
`, SpriteKind.Player)
hero.setPosition(30, 106)
controller.moveSprite(hero, 110, 0)
hero.ay = 350
hero.setStayInScreen(true)

game.onUpdate(function () {
    if (controller.left.isPressed()) {
        facing = -1
    } else if (controller.right.isPressed()) {
        facing = 1
    }
})

// Jump
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (hero.y >= 106 || hero.vy == 0) {
        hero.vy = -195
        music.jumpUp.play()
    }
})
controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    if (hero.y >= 106 || hero.vy == 0) {
        hero.vy = -195
        music.jumpUp.play()
    }
})

// Fire Explosive Weapon (B Button)
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    music.pewPew.play()
    let blast = sprites.createProjectileFromSprite(img`
        . . 5 5 5 5 . .
        . 5 4 4 4 4 5 .
        5 4 2 1 1 2 4 5
        5 4 2 1 1 2 4 5
        . 5 4 4 4 4 5 .
        . . 5 5 5 5 . .
    `, hero, facing * 170, 0)
    blast.startEffect(effects.fire, 300)

    if (weaponTier >= 2) {
        let upRocket = sprites.createProjectileFromSprite(img`
            . 2 4 5 .
            2 4 1 5 2
            . 2 4 5 .
        `, hero, facing * 160, -25)
        let downRocket = sprites.createProjectileFromSprite(img`
            . 2 4 5 .
            2 4 1 5 2
            . 2 4 5 .
        `, hero, facing * 160, 25)
    }
})

// Spawn Armor & Weapon Crates every 4 seconds
game.onUpdateInterval(4000, function () {
    let crate = sprites.create(img`
        . 5 5 5 5 5 5 .
        5 4 4 4 4 4 4 5
        5 4 1 1 1 1 4 5
        5 4 1 9 9 1 4 5
        5 4 1 1 1 1 4 5
        5 4 4 4 4 4 4 5
        . 5 5 5 5 5 5 .
    `, SpriteKind.PowerUp)
    crate.setPosition(randint(20, 140), randint(60, 108))
})

// Collecting Crates now awards +15 Points immediately
sprites.onOverlap(SpriteKind.Player, SpriteKind.PowerUp, function (sprite, otherSprite) {
    otherSprite.destroy(effects.confetti, 250)
    music.powerUp.play()
    info.changeScoreBy(15)
    if (Math.percentChance(50)) {
        weaponTier += 1
        hero.sayText("WEAPON LVL " + weaponTier + "!", 1000)
    } else {
        armorShield += 2
        hero.sayText("ARMOR +2!", 1000)
    }
    sprites.destroyAllSpritesOfKind(SpriteKind.EnemyShot, effects.rings, 200)
})

// Spawn Taller Elite Raiders aligned with Hero height
game.onUpdateInterval(3000, function () {
    bossKnight = sprites.create(img`
        . . . 2 2 2 2 2 2 2 2 . . .
        . . 2 5 5 5 5 5 5 5 5 2 . .
        . 2 5 f f 5 5 5 5 f f 5 2 .
        . 2 5 2 2 5 5 5 5 2 2 5 2 .
        . 2 5 5 5 5 5 5 5 5 5 5 2 .
        . . 2 2 2 2 2 2 2 2 2 2 . .
        . 4 4 2 2 5 5 5 5 2 2 4 4 .
        4 2 2 2 5 5 2 2 5 5 2 2 2 4
        4 2 2 2 5 2 2 2 2 5 2 2 2 4
        4 2 . 2 5 2 2 2 2 5 2 . 2 4
        . . . 2 2 2 2 2 2 2 2 . . .
        . . . 5 5 . . . . 5 5 . . .
        . . . 5 5 . . . . 5 5 . . .
        . . . 2 2 . . . . 2 2 . . .
    `, SpriteKind.Enemy)
    bossKnight.setPosition(randint(0, 1) == 0 ? 155 : 5, 106)
    bossKnight.follow(hero, 45)
    bossKnight.z = 2
})

// Enemy Fire
game.onUpdateInterval(1800, function () {
    for (let enemy of sprites.allOfKind(SpriteKind.Enemy)) {
        let dir = hero.x < enemy.x ? -1 : 1
        let enemyBolt = sprites.createProjectileFromSprite(img`
            . 2 2 2 .
            2 5 1 5 2
            . 2 2 2 .
        `, enemy, dir * 110, 0)
        enemyBolt.setKind(SpriteKind.EnemyShot)
    }
})

// Hit Enemy (+5 per hit, +25 on defeat)
sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Enemy, function (blast, enemy) {
    blast.destroy(effects.fire, 250)
    scene.cameraShake(3, 150)
    music.smallCrash.play()
    info.changeScoreBy(5)
    enemy.z += -1
    if (enemy.z <= 0) {
        enemy.destroy(effects.disintegrate, 300)
        scene.cameraShake(5, 250)
        music.bigCrash.play()
        info.changeScoreBy(25)
    }
})

// Player Damage Check
sprites.onOverlap(SpriteKind.Player, SpriteKind.EnemyShot, function (sprite, shot) {
    shot.destroy(effects.fire, 200)
    scene.cameraShake(4, 200)
    if (armorShield > 0) {
        armorShield += -1
        hero.sayText("ARMOR BLOCK!", 600)
    } else {
        info.changeLifeBy(-1)
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, enemy) {
    enemy.destroy(effects.fire, 250)
    scene.cameraShake(5, 250)
    if (armorShield > 0) {
        armorShield += -1
        hero.sayText("ARMOR BLOCK!", 600)
    } else {
        info.changeLifeBy(-1)
    }
})
