# res://scenes/locations/Player.gd
# CONTINUITY - Player Character
# Simple top-down movement with slight isometric feel
extends CharacterBody2D

# ============================================================================
# CONFIGURATION
# ============================================================================
@export var move_speed: float = 150.0
@export var sprite_frames: SpriteFrames

# ============================================================================
# NODE REFERENCES
# ============================================================================
@onready var sprite = $Sprite
@onready var collision = $Collision

# ============================================================================
# STATE
# ============================================================================
var facing_direction: Vector2 = Vector2.DOWN
var is_moving: bool = false

# ============================================================================
# PHYSICS
# ============================================================================
func _physics_process(delta):
	# Get input
	var input_dir = Vector2.ZERO
	input_dir.x = Input.get_axis("move_left", "move_right")
	input_dir.y = Input.get_axis("move_up", "move_down")
	
	# Normalize diagonal movement
	if input_dir.length() > 1:
		input_dir = input_dir.normalized()
	
	# Apply movement
	velocity = input_dir * move_speed
	
	# Update animation state
	is_moving = input_dir.length() > 0.1
	if is_moving:
		facing_direction = input_dir.normalized()
	
	_update_animation()
	
	move_and_slide()

func _update_animation():
	"""Update sprite animation based on movement"""
	if not sprite:
		return
	
	# Simple 4-direction facing
	# For now, just flip sprite based on horizontal direction
	if facing_direction.x < -0.1:
		sprite.flip_h = true
	elif facing_direction.x > 0.1:
		sprite.flip_h = false
	
	# TODO: Add actual walk animations
	# if is_moving:
	#     sprite.play("walk")
	# else:
	#     sprite.play("idle")
