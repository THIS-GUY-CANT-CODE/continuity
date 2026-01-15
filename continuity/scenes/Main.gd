# Main.gd - Connects UI to GameEngine, handles scene flow
extends Node

# UI References
@onready var cycle_label: Label = $CanvasLayer/HUD/TopBar/CycleLabel
@onready var time_label: Label = $CanvasLayer/HUD/TopBar/TimeLabel
@onready var location_label: Label = $CanvasLayer/HUD/TopBar/LocationLabel
@onready var game_viewport: SubViewport = $CanvasLayer/GameContainer/SubViewport

# Location buttons
@onready var btn_home: Button = $CanvasLayer/HUD/BottomPanel/ActionButtons/BtnHome
@onready var btn_processing: Button = $CanvasLayer/HUD/BottomPanel/ActionButtons/BtnProcessing
@onready var btn_archive: Button = $CanvasLayer/HUD/BottomPanel/ActionButtons/BtnArchive
@onready var btn_university: Button = $CanvasLayer/HUD/BottomPanel/ActionButtons/BtnUniversity
@onready var btn_end_cycle: Button = $CanvasLayer/HUD/BottomPanel/EndCycleBtn

# Location scenes (load these)
var location_scenes: Dictionary = {
	"home": preload("res://scenes/locations/Home.tscn") if ResourceLoader.exists("res://scenes/locations/Home.tscn") else null,
	"processing": preload("res://scenes/locations/Processing.tscn") if ResourceLoader.exists("res://scenes/locations/Processing.tscn") else null,
	"archive": preload("res://scenes/locations/Archive.tscn") if ResourceLoader.exists("res://scenes/locations/Archive.tscn") else null,
	"university": preload("res://scenes/locations/University.tscn") if ResourceLoader.exists("res://scenes/locations/University.tscn") else null
}

var current_location_node: Node = null

func _ready() -> void:
	# Connect to GameEngine signals
	GameEngine.cycle_started.connect(_on_cycle_started)
	GameEngine.time_changed.connect(_on_time_changed)
	GameEngine.cycle_ended.connect(_on_cycle_ended)
	GameEngine.location_changed.connect(_on_location_changed)
	GameEngine.removal_triggered.connect(_on_removal)
	
	# Connect buttons
	btn_home.pressed.connect(func(): _travel_to("home"))
	btn_processing.pressed.connect(func(): _travel_to("processing"))
	btn_archive.pressed.connect(func(): _travel_to("archive"))
	btn_university.pressed.connect(func(): _travel_to("university"))
	btn_end_cycle.pressed.connect(_on_end_cycle_pressed)
	
	# Start the game
	_update_ui()
	GameEngine.start_cycle()
	_load_location("home")

func _update_ui() -> void:
	cycle_label.text = "CYCLE: %d" % GameEngine.cycle
	time_label.text = "TIME: %d" % GameEngine.time_left
	location_label.text = "LOCATION: %s" % GameEngine.current_location.to_upper()
	
	# Highlight current location button
	btn_home.disabled = (GameEngine.current_location == "home")
	btn_processing.disabled = (GameEngine.current_location == "processing")
	btn_archive.disabled = (GameEngine.current_location == "archive")
	btn_university.disabled = (GameEngine.current_location == "university")

func _travel_to(destination: String) -> void:
	if GameEngine.travel_to(destination):
		_load_location(destination)

func _load_location(location_name: String) -> void:
	# Clear current location
	if current_location_node:
		current_location_node.queue_free()
		current_location_node = null
	
	# Load new location
	var scene = location_scenes.get(location_name)
	if scene:
		current_location_node = scene.instantiate()
		game_viewport.add_child(current_location_node)
	else:
		# Placeholder if scene doesn't exist yet
		var placeholder = ColorRect.new()
		placeholder.color = Color(0.2, 0.2, 0.25)
		placeholder.set_anchors_preset(Control.PRESET_FULL_RECT)
		
		var label = Label.new()
		label.text = location_name.to_upper() + "\n[Location not yet built]"
		label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		label.set_anchors_preset(Control.PRESET_CENTER)
		placeholder.add_child(label)
		
		game_viewport.add_child(placeholder)
		current_location_node = placeholder

# === Signal Handlers ===

func _on_cycle_started() -> void:
	_update_ui()
	print("[MAIN] Cycle %d started" % GameEngine.cycle)

func _on_time_changed(time_left: int) -> void:
	time_label.text = "TIME: %d" % time_left

func _on_cycle_ended() -> void:
	_update_ui()
	# Brief pause, then start new cycle
	await get_tree().create_timer(0.5).timeout
	
	if GameEngine.is_game_over():
		_show_removal_sequence()
	else:
		GameEngine.start_cycle()

func _on_location_changed(location_name: String) -> void:
	_update_ui()

func _on_end_cycle_pressed() -> void:
	GameEngine.end_cycle()

func _on_removal(reason: String) -> void:
	_show_removal_sequence(reason)

func _show_removal_sequence(reason: String = "") -> void:
	# Clear game viewport
	for child in game_viewport.get_children():
		child.queue_free()
	
	# Create ending screen
	var ending = ColorRect.new()
	ending.color = Color(0.1, 0.1, 0.1)
	ending.set_anchors_preset(Control.PRESET_FULL_RECT)
	
	var vbox = VBoxContainer.new()
	vbox.set_anchors_preset(Control.PRESET_CENTER)
	vbox.alignment = BoxContainer.ALIGNMENT_CENTER
	
	var title = Label.new()
	title.text = "PROCESSING CONCLUDED"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 24)
	vbox.add_child(title)
	
	var spacer = Control.new()
	spacer.custom_minimum_size = Vector2(0, 40)
	vbox.add_child(spacer)
	
	if reason != "":
		var reason_label = Label.new()
		reason_label.text = reason
		reason_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		reason_label.add_theme_color_override("font_color", Color(0.6, 0.6, 0.6))
		vbox.add_child(reason_label)
	
	# The cruel detail: show academic success
	var spacer2 = Control.new()
	spacer2.custom_minimum_size = Vector2(0, 60)
	vbox.add_child(spacer2)
	
	var academic = Label.new()
	academic.text = "Academic Year: PASSED\nFinal Grade: B+"
	academic.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	academic.add_theme_color_override("font_color", Color(0.4, 0.5, 0.4))
	vbox.add_child(academic)
	
	ending.add_child(vbox)
	game_viewport.add_child(ending)
	
	# Disable all navigation
	btn_home.disabled = true
	btn_processing.disabled = true
	btn_archive.disabled = true
	btn_university.disabled = true
	btn_end_cycle.disabled = true
	
	# Player can still move camera but nothing matters
	print("[MAIN] === GAME OVER === %s" % reason)
