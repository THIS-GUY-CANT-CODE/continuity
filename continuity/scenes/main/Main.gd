# res://scenes/main/Main.gd
# CONTINUITY - Main Scene Controller
# Handles game flow, scene transitions, and overall state
extends Node

# ============================================================================
# SCENE REFERENCES
# ============================================================================
@onready var hud = $HUD
@onready var current_scene_container = $CurrentScene

# Scene paths
const SCENES = {
	"title": "res://scenes/ui/TitleScreen.tscn",
	"home": "res://scenes/locations/Home.tscn",
	"processing": "res://scenes/locations/Processing.tscn",
	"archive": "res://scenes/locations/Archive.tscn",
	"university": "res://scenes/locations/University.tscn",
	"allocation": "res://scenes/locations/Allocation.tscn",
	"corridor": "res://scenes/locations/Corridor.tscn",
	"desk": "res://scenes/ui/DeskView.tscn",
	"folder": "res://scenes/ui/FolderView.tscn",
	"ending": "res://scenes/ui/EndingSequence.tscn"
}

# ============================================================================
# STATE
# ============================================================================
var current_scene: Node = null
var game_started: bool = false

# ============================================================================
# INITIALIZATION
# ============================================================================
func _ready():
	# Connect to engine signals
	GameEngine.cycle_started.connect(_on_cycle_started)
	GameEngine.cycle_ended.connect(_on_cycle_ended)
	GameEngine.time_depleted.connect(_on_time_depleted)
	GameEngine.removal_triggered.connect(_on_removal_triggered)
	
	# Connect to location manager
	LocationManager.location_changed.connect(_on_location_changed)
	
	# Start at title screen
	_show_title_screen()

func _show_title_screen():
	"""Show the title/start screen"""
	# For now, just start the game directly
	# TODO: Implement title screen
	start_new_game()

# ============================================================================
# GAME FLOW
# ============================================================================
func start_new_game():
	"""Initialize and start a new game"""
	game_started = true
	GameEngine.start_new_game()
	LocationManager.start_cycle()
	
	# Load home scene
	_load_location("home")
	
	# Update HUD
	if hud:
		hud.update_display()

func _on_cycle_started(cycle_number: int):
	"""Handle new cycle start"""
	print("[MAIN] Cycle %d started" % cycle_number)
	
	if hud:
		hud.show_cycle_start(cycle_number)

func _on_cycle_ended(cycle_number: int):
	"""Handle cycle end"""
	print("[MAIN] Cycle %d ended" % cycle_number)

func _on_time_depleted():
	"""Handle running out of time"""
	print("[MAIN] Time depleted - ending cycle")
	# Force return home and end cycle
	_load_location("home")
	
	# Show time depleted message
	if hud:
		hud.show_message("Day concluded.")
	
	# End cycle after brief delay
	await get_tree().create_timer(2.0).timeout
	GameEngine.end_cycle()

func _on_removal_triggered(reason: String):
	"""Handle the removal ending"""
	print("[MAIN] REMOVAL TRIGGERED: ", reason)
	_start_ending_sequence(reason)

# ============================================================================
# SCENE MANAGEMENT
# ============================================================================
func _load_location(location_id: String):
	"""Load a location scene"""
	if not SCENES.has(location_id):
		push_error("Unknown location: " + location_id)
		return
	
	# Clear current scene
	if current_scene:
		current_scene.queue_free()
	
	# Load new scene
	var scene_path = SCENES[location_id]
	var packed_scene = load(scene_path)
	
	if packed_scene:
		current_scene = packed_scene.instantiate()
		current_scene_container.add_child(current_scene)
		
		# Connect scene signals if they exist
		if current_scene.has_signal("interaction_requested"):
			current_scene.interaction_requested.connect(_on_interaction_requested)
		if current_scene.has_signal("exit_requested"):
			current_scene.exit_requested.connect(_on_exit_requested)

func _on_location_changed(from_loc: String, to_loc: String):
	"""Handle location change from LocationManager"""
	_load_location(to_loc)
	
	if hud:
		hud.update_location(to_loc)

func _on_interaction_requested(interaction_id: String):
	"""Handle interaction request from location scene"""
	match interaction_id:
		"use_desk":
			_open_desk_view()
		"check_mail":
			_check_mailbox()
		"leave":
			_open_corridor()
		_:
			# Handle specific location interactions
			_handle_interaction(interaction_id)

func _on_exit_requested():
	"""Handle exit request - go to corridor"""
	_open_corridor()

# ============================================================================
# SPECIAL VIEWS
# ============================================================================
func _open_desk_view():
	"""Open the desk document examination view"""
	# TODO: Load desk view overlay
	print("[MAIN] Opening desk view")

func _open_corridor():
	"""Open the corridor/world map for travel"""
	# TODO: Load corridor scene
	print("[MAIN] Opening corridor")

func _check_mailbox():
	"""Check the mailbox at home"""
	var items = GameEngine.mailbox_items
	print("[MAIN] Mailbox has %d items" % items.size())
	
	# TODO: Show mailbox UI

func _handle_interaction(interaction_id: String):
	"""Handle generic interactions"""
	var point = LocationManager.interact_with(interaction_id)
	if point.is_empty():
		return
	
	print("[MAIN] Interaction: ", point)
	
	# TODO: Implement specific interaction handlers

# ============================================================================
# ENDING SEQUENCE
# ============================================================================
func _start_ending_sequence(reason: String):
	"""Start the removal ending sequence"""
	print("[MAIN] Starting ending sequence")
	
	# Clear current scene
	if current_scene:
		current_scene.queue_free()
	
	# TODO: Load ending sequence scene
	# For now, just show message
	if hud:
		hud.show_removal_message(reason)

# ============================================================================
# INPUT HANDLING
# ============================================================================
func _input(event):
	if not game_started:
		return
	
	# Open folder with F key
	if event.is_action_pressed("open_folder"):
		_toggle_folder_view()

func _toggle_folder_view():
	"""Toggle the folder view overlay"""
	# TODO: Implement folder view toggle
	print("[MAIN] Toggling folder view")
