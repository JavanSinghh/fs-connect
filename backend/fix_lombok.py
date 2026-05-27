import os
import re

model_dir = "src/main/java/com/fsc/model"
for filename in ["User.java", "Connection.java", "ChatMessage.java"]:
    filepath = os.path.join(model_dir, filename)
    with open(filepath, 'r') as f:
        content = f.read()
    
    # Remove lombok imports
    content = re.sub(r'import lombok\..*;\n', '', content)
    # Remove annotations
    content = re.sub(r'@Data\n', '', content)
    content = re.sub(r'@NoArgsConstructor\n', '', content)
    content = re.sub(r'@AllArgsConstructor\n', '', content)
    
    # Extract fields to generate getters/setters
    fields = re.findall(r'private (\w+) (\w+)(?: =.*)?;', content)
    
    # Find class name
    class_name = re.search(r'public class (\w+)', content).group(1)
    
    getters_setters = "\n\n    public " + class_name + "() {}\n"
    
    for _type, _name in fields:
        capitalized = _name[0].upper() + _name[1:]
        getters_setters += f"""
    public {_type} get{capitalized}() {{
        return {_name};
    }}

    public void set{capitalized}({_type} {_name}) {{
        this.{_name} = {_name};
    }}
"""
    
    # Insert before last brace
    content = content.rsplit('}', 1)[0] + getters_setters + "}\n"
    
    with open(filepath, 'w') as f:
        f.write(content)

print("Fixed models.")
