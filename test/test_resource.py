import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
import familienkalender as fk
class Res:
    def __init__(self): self.items=[{"id":"a","type":"module","url":"/hacsfiles/x.js"},{"id":"b","type":"module","url":"/familienkalender_static/familienkalender-card.js?v=1.0.0"}]; self.loaded=False
    async def async_load(self): pass
    def async_items(self): return self.items
    async def async_create_item(self, d): self.items.append({"id":"n","url":d["url"],"type":d["res_type"]})
    async def async_update_item(self, i, d): [x.update(url=d["url"]) for x in self.items if x["id"]==i]
    async def async_delete_item(self, i): self.items=[x for x in self.items if x["id"]!=i]
async def main():
    hass=types.SimpleNamespace(data={"lovelace": types.SimpleNamespace(resources=Res(), mode="storage")})
    await fk._async_register_resource(hass)
    urls=[i["url"] for i in hass.data["lovelace"].resources.items]
    assert urls==["/hacsfiles/x.js", f"/familienkalender_static/familienkalender-card.js?v={fk.VERSION}"], urls
    hass.data["lovelace"].resources.items.pop()
    await fk._async_register_resource(hass); assert len(hass.data["lovelace"].resources.items)==2
    await fk._async_remove_resource(hass); assert [i["url"] for i in hass.data["lovelace"].resources.items]==["/hacsfiles/x.js"]
    hass2=types.SimpleNamespace(data={"lovelace": types.SimpleNamespace(resources=object())})  # YAML-Modus
    await fk._async_register_resource(hass2)
    print("RESSOURCEN-TEST OK")
asyncio.run(main())
