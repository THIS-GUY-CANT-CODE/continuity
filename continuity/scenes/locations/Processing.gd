# Processing.gd - The bureaucratic center
extends Node2D

@onready var number_display: Label = $Room/NumberDisplay
@onready var status_label: Label = $Room/StatusLabel

var current_serving: int = 0
var player_number: int = 0

func _ready() -> void:
	# Randomize the current number
	current_serving = randi() % 50 + 100
	player_number = current_serving + (randi() % 5) + 1
	
	_update_display()
	
	# Make counter clickable
	$Room/Counter.gui_input.connect(_on_counter_clicked)

func _update_display() -> void:
	number_display.text = "NOW SERVING: %d" % current_serving

func _on_counter_clicked(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed:
		_try_submit()

func _try_submit() -> void:
	# Check if player has documents to submit
	if GameEngine.folder.is_empty():
		status_label.text = "No documents in folder."
		return
	
	# Check player's number
	if player_number > current_serving:
		status_label.text = "Your number: %d. Please wait." % player_number
		# Time passes while waiting
		GameEngine.spend_time(10)
		current_serving += 1
		_update_display()
		
		if current_serving >= player_number:
			status_label.text = "Your turn. Approach window 2."
		return
	
	# Can submit - show document selection
	_show_submit_dialog()

func _show_submit_dialog() -> void:
	var dialog = AcceptDialog.new()
	dialog.title = "Submit Document"
	
	var vbox = VBoxContainer.new()
	
	var label = Label.new()
	label.text = "Select document to submit:"
	vbox.add_child(label)
	
	var list = ItemList.new()
	list.custom_minimum_size = Vector2(300, 200)
	for doc in GameEngine.folder:
		list.add_item(doc.get("title", "Untitled"))
	vbox.add_child(list)
	
	dialog.add_child(vbox)
	add_child(dialog)
	dialog.popup_centered()
	
	dialog.confirmed.connect(func():
		var selected = list.get_selected_items()
		if selected.size() > 0:
			var doc = GameEngine.folder[selected[0]]
			if GameEngine.action_submit(doc.get("id", ""), "processing"):
				status_label.text = "Document submitted. Processing time: 1-2 cycles."
			else:
				status_label.text = "Submission failed."
		dialog.queue_free()
	)
	
	dialog.canceled.connect(func(): dialog.queue_free())
