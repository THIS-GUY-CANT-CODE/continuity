# res://scenes/ui/HUD.gd
# CONTINUITY - Heads Up Display
# Shows cycle, time, location - deliberately minimal
extends CanvasLayer

# ============================================================================
# NODE REFERENCES
# ============================================================================
@onready var cycle_label = $HUDContainer/TopBar/CycleLabel
@onready var time_label = $HUDContainer/TopBar/TimeLabel
@onready var location_label = $HUDContainer/TopBar/LocationLabel
@onready var message_panel = $HUDContainer/MessagePanel
@onready var message_label = $HUDContainer/MessagePanel/MessageLabel

# ============================================================================
# STATE
# ============================================================================
var message_timer: float = 0.0
var message_showing: bool = false

# ============================================================================
# INITIALIZATION
# ============================================================================
func _ready():
	# Connect to engine signals
	GameEngine.time_changed.connect(_on_time_changed)
	GameEngine.cycle_started.connect(_on_cycle_started)
	
	# Hide message panel initially
	if message_panel:
		message_panel.visible = false
	
	# Initial update
	update_display()

func _process(delta):
	# Auto-hide messages
	if message_showing:
		message_timer -= delta
		if message_timer <= 0:
			hide_message()

# ============================================================================
# DISPLAY UPDATES
# ============================================================================
func update_display():
	"""Update all HUD elements"""
	if cycle_label:
		cycle_label.text = "CYCLE %d" % GameEngine.cycle
	
	if time_label:
		time_label.text = "TIME: %d" % GameEngine.time_left
	
	if location_label:
		var loc_name = LocationManager.LOCATIONS.get(
			LocationManager.current_location, {}
		).get("name", "UNKNOWN")
		location_label.text = loc_name.to_upper()

func _on_time_changed(time_remaining: int):
	"""Handle time change"""
	if time_label:
		time_label.text = "TIME: %d" % time_remaining
		
		# Visual warning when low
		if time_remaining <= 20:
			time_label.add_theme_color_override("font_color", Color(0.8, 0.3, 0.3))
		else:
			time_label.remove_theme_color_override("font_color")

func _on_cycle_started(cycle_number: int):
	"""Handle new cycle"""
	if cycle_label:
		cycle_label.text = "CYCLE %d" % cycle_number
	
	# Reset time color
	if time_label:
		time_label.remove_theme_color_override("font_color")
	
	update_display()

func update_location(location_id: String):
	"""Update location display"""
	if location_label:
		var loc_name = LocationManager.LOCATIONS.get(
			location_id, {}
		).get("name", "UNKNOWN")
		location_label.text = loc_name.to_upper()

# ============================================================================
# MESSAGE SYSTEM
# ============================================================================
func show_message(text: String, duration: float = 3.0):
	"""Show a message on screen"""
	if message_label:
		message_label.text = text
	
	if message_panel:
		message_panel.visible = true
	
	message_showing = true
	message_timer = duration

func hide_message():
	"""Hide the message panel"""
	if message_panel:
		message_panel.visible = false
	message_showing = false

func show_cycle_start(cycle_number: int):
	"""Show cycle start message"""
	show_message("Cycle %d begins." % cycle_number, 2.0)

func show_removal_message(reason: String):
	"""Show the removal message - final"""
	if message_label:
		message_label.text = reason
	
	if message_panel:
		message_panel.visible = true
	
	# This message doesn't auto-hide
	message_showing = false

# ============================================================================
# FOLDER INDICATOR
# ============================================================================
func update_folder_indicator(item_count: int):
	"""Update folder status indicator"""
	# TODO: Add folder indicator to HUD
	pass
