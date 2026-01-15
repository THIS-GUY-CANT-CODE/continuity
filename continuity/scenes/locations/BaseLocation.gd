# res://scenes/locations/BaseLocation.gd
# CONTINUITY - Base Location Scene
# All location scenes inherit from this
extends Node2D
class_name BaseLocation

# ============================================================================
# SIGNALS
# ============================================================================
signal interaction_requested(interaction_id: String)
signal exit_requested

# ============================================================================
# CONFIGURATION - Override in child classes
# ============================================================================
@export var location_id: String = ""
@export var player_start_position: Vector2 = Vector2(640, 500)

# ============================================================================
# NODE REFERENCES
# ============================================================================
@onready var player = $Player
@onready var interaction_points = $InteractionPoints
@onready var tilemap = $TileMap

# ============================================================================
# STATE
# ============================================================================
var current_interaction: String = ""
var nearby_interactions: Array = []

# ============================================================================
# INITIALIZATION
# ============================================================================
func _ready():
	# Position player
	if player:
		player.position = player_start_position
	
	# Setup interaction areas
	_setup_interactions()
	
	print("[LOC] Entered: ", location_id)

func _setup_interactions():
	"""Setup interaction point detection"""
	if not interaction_points:
		return
	
	for point in interaction_points.get_children():
		if point is Area2D:
			point.body_entered.connect(_on_interaction_area_entered.bind(point))
			point.body_exited.connect(_on_interaction_area_exited.bind(point))

# ============================================================================
# INTERACTION HANDLING
# ============================================================================
func _on_interaction_area_entered(body, point: Area2D):
	"""Player entered an interaction area"""
	if body != player:
		return
	
	var point_id = point.name.to_lower()
	if not point_id in nearby_interactions:
		nearby_interactions.append(point_id)
	
	# Show interaction prompt
	_show_interaction_prompt(point_id)

func _on_interaction_area_exited(body, point: Area2D):
	"""Player left an interaction area"""
	if body != player:
		return
	
	var point_id = point.name.to_lower()
	nearby_interactions.erase(point_id)
	
	# Hide prompt if no interactions nearby
	if nearby_interactions.is_empty():
		_hide_interaction_prompt()

func _show_interaction_prompt(point_id: String):
	"""Show interaction prompt - override in child"""
	# Default: just print
	print("[LOC] Near: ", point_id, " - Press E to interact")

func _hide_interaction_prompt():
	"""Hide interaction prompt - override in child"""
	pass

# ============================================================================
# INPUT
# ============================================================================
func _input(event):
	# Interact with nearest point
	if event.is_action_pressed("interact") and not nearby_interactions.is_empty():
		var point_id = nearby_interactions[0]
		_do_interaction(point_id)

func _do_interaction(point_id: String):
	"""Perform interaction with a point"""
	print("[LOC] Interacting with: ", point_id)
	
	# Special case: exit
	if point_id in ["exit", "door"]:
		emit_signal("exit_requested")
		return
	
	# Emit for main scene to handle
	emit_signal("interaction_requested", point_id)

# ============================================================================
# UTILITY
# ============================================================================
func get_location_data() -> Dictionary:
	"""Get this location's data from LocationManager"""
	return LocationManager.get_location_data(location_id)
