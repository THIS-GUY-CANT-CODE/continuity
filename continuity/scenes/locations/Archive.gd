# Archive.gd - The archive: source of truth that is never true
# Records here are VIEW ONLY but needed for cross-reference
# They change between visits, always slightly wrong
extends Node2D

@onready var status_label: Label = $Room/StatusLabel

# Stored "official" records - these mutate
var official_records: Dictionary = {}

func _ready() -> void:
	_initialize_records()
	
	# Make cabinets clickable
	for cabinet in $Room/FilingCabinets.get_children():
		cabinet.gui_input.connect(func(event): _on_cabinet_clicked(event, cabinet))
	
	$Room/ReferenceDesk.gui_input.connect(_on_desk_clicked)

func _initialize_records() -> void:
	# These are the "official" versions - always slightly off
	official_records = {
		"personal": {
			"name": "Your Name",  # Will have typos
			"address": "14 Northfield Ln, 3B",  # Different format than what player confirmed
			"id_number": "STU-2847-X"
		},
		"enrollment": {
			"status": "ACTIVE",
			"start_date": "Previous cycle",
			"valid_until": "End of period"
		},
		"permits": {
			"work_permit": "NOT ISSUED",
			"study_permit": "PENDING RENEWAL"
		}
	}
	
	# Introduce subtle errors based on cycle
	_introduce_drift()

func _introduce_drift() -> void:
	# Records drift from what player knows
	var cycle = GameEngine.cycle
	
	if cycle >= 2:
		# Name gets slightly wrong
		official_records["personal"]["name"] = "Your Nane"  # Typo
	
	if cycle >= 4:
		# Address format changes
		official_records["personal"]["address"] = "Unit 3B, Northfield Lane 14"
	
	if cycle >= 6:
		# Status becomes ambiguous
		official_records["enrollment"]["status"] = "ACTIVE (REVIEW PENDING)"

func _on_cabinet_clicked(event: InputEvent, cabinet: ColorRect) -> void:
	if event is InputEventMouseButton and event.pressed:
		GameEngine.spend_time(8)
		_search_cabinet(cabinet.get_node("Label").text)

func _search_cabinet(range_label: String) -> void:
	status_label.text = "Searching %s..." % range_label
	
	# Simulate search delay
	await get_tree().create_timer(0.5).timeout
	
	# Show records
	_show_records_dialog()

func _show_records_dialog() -> void:
	var dialog = AcceptDialog.new()
	dialog.title = "Official Records (VIEW ONLY)"
	dialog.size = Vector2(500, 400)
	
	var text = "=== PERSONAL INFORMATION ===\n"
	for key in official_records["personal"]:
		text += "%s: %s\n" % [key.capitalize(), official_records["personal"][key]]
	
	text += "\n=== ENROLLMENT STATUS ===\n"
	for key in official_records["enrollment"]:
		text += "%s: %s\n" % [key.capitalize(), official_records["enrollment"][key]]
	
	text += "\n=== PERMITS ===\n"
	for key in official_records["permits"]:
		text += "%s: %s\n" % [key.capitalize(), official_records["permits"][key]]
	
	text += "\n[These records cannot be modified here.\n"
	text += "Submit corrections at Processing.]"
	
	dialog.dialog_text = text
	add_child(dialog)
	dialog.popup_centered()
	dialog.confirmed.connect(func(): dialog.queue_free())
	
	# Viewing records counts as referencing
	GameEngine._reference_count += 1
	GameEngine._exposure += 0.05
	
	status_label.text = "Records retrieved. View only."

func _on_desk_clicked(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed:
		_show_cross_reference_help()

func _show_cross_reference_help() -> void:
	var dialog = AcceptDialog.new()
	dialog.title = "Reference Desk"
	dialog.dialog_text = """Cross-Reference Instructions:

1. View official records in filing cabinets
2. Compare with documents in your folder
3. Note any discrepancies
4. Submit corrections at Processing

Note: Records shown here are the authoritative version.
Your personal documents should match these records.

If discrepancies exist, you must file for correction.
Uncorrected discrepancies may affect your status."""
	
	add_child(dialog)
	dialog.popup_centered()
	dialog.confirmed.connect(func(): dialog.queue_free())
